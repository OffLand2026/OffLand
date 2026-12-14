import Foundation
import FamilyControls
import ManagedSettings
import DeviceActivity

/// Insel-Schutz: Beim Öffnen gewählter Apps steht die Insel in der Tür (Apples „Shield“).
/// Gemeinsamer Teil für App, Monitor-Erweiterung, ShieldConfiguration und ShieldAction.
/// Alles liegt im gemeinsamen App-Group-Speicher, OffLand selbst sieht nie, welche Apps gewählt sind.
enum IslandShield {
    static let group = "group.com.offland2026.offland"
    static var defaults: UserDefaults? { UserDefaults(suiteName: group) }
    static let store = ManagedSettingsStore(named: ManagedSettingsStore.Name("offland.shield"))
    static let evening = DeviceActivityName("offland.shield.evening")
    static let relock = DeviceActivityName("offland.shield.relock")
    static let eveningHour = 21

    /// "off", "always", "evening" (ab 21 Uhr), "focus" (während der Fokus-Bootsfahrt) oder "plan" (eigene Zeitfenster, Plus)
    static var mode: String { defaults?.string(forKey: "shieldMode") ?? "off" }
    /// Wie lange „Trotzdem öffnen“ freigibt (Minuten Nutzung)
    static var unlockMinutes: Int { let v = defaults?.integer(forKey: "shieldUnlock") ?? 0; return v > 0 ? v : 5 }

    static func selection() -> FamilyActivitySelection? {
        guard let d = defaults?.data(forKey: "shieldSel") else { return nil }
        return try? PropertyListDecoder().decode(FamilyActivitySelection.self, from: d)
    }
    static func save(_ s: FamilyActivitySelection) {
        if let d = try? PropertyListEncoder().encode(s) { defaults?.set(d, forKey: "shieldSel") }
    }
    static func count(of s: FamilyActivitySelection?) -> Int {
        guard let s = s else { return 0 }
        return s.applicationTokens.count + s.categoryTokens.count + s.webDomainTokens.count
    }

    static func shouldShield(_ date: Date = Date()) -> Bool {
        if mode != "off" && boatOn(date) { return true }   // Während der Fokus-Bootsfahrt immer, egal welcher Modus
        switch mode {
        case "always": return true
        case "evening": return Calendar.current.component(.hour, from: date) >= eveningHour
        case "focus": return boatOn(date)
        case "plan": return inWindow(date)
        default: return false
        }
    }

    // MARK: Eigene Zeitfenster (Plus): Minuten ab Mitternacht, Ende vor Anfang = über Mitternacht

    static var windows: [(Int, Int)] {
        guard let a = defaults?.array(forKey: "shieldWins") as? [[Int]] else { return [] }
        return a.compactMap { $0.count == 2 ? ($0[0], $0[1]) : nil }
    }
    static func saveWindows(_ w: [[Int]]) { defaults?.set(Array(w.prefix(4)), forKey: "shieldWins") }
    static func inWindow(_ date: Date) -> Bool {
        let c = Calendar.current.dateComponents([.hour, .minute], from: date)
        let m = (c.hour ?? 0) * 60 + (c.minute ?? 0)
        return windows.contains { s, e in
            let end = e >= 1440 ? 1440 : e
            return s < end ? (m >= s && m < end) : (m >= s || m < end)
        }
    }
    static func windowName(_ i: Int) -> DeviceActivityName { DeviceActivityName("offland.shield.w\(i)") }
    static func isWindow(_ a: DeviceActivityName) -> Bool { a.rawValue.hasPrefix("offland.shield.w") }
    /// Für jedes Fenster ein täglicher Zeitplan; Beginn und Ende schalten den Schutz in der Monitor-Erweiterung
    static func scheduleWindows(_ on: Bool) {
        let c = DeviceActivityCenter()
        c.stopMonitoring((0..<4).map(windowName))
        guard on else { return }
        for (i, w) in windows.prefix(4).enumerated() {
            let e = w.1 >= 1440 ? 1439 : w.1   // 24:00 heißt hier 23:59
            try? c.startMonitoring(windowName(i), during: DeviceActivitySchedule(
                intervalStart: DateComponents(hour: w.0 / 60, minute: w.0 % 60),
                intervalEnd: DateComponents(hour: e / 60, minute: e % 60),
                repeats: true))
        }
    }
    static func apply() {
        guard let s = selection(), count(of: s) > 0 else { clear(); return }
        store.shield.applications = s.applicationTokens.isEmpty ? nil : s.applicationTokens
        store.shield.applicationCategories = s.categoryTokens.isEmpty ? nil : .specific(s.categoryTokens)
        store.shield.webDomains = s.webDomainTokens.isEmpty ? nil : s.webDomainTokens
        store.shield.webDomainCategories = s.categoryTokens.isEmpty ? nil : .specific(s.categoryTokens)
    }
    static func clear() {
        store.shield.applications = nil
        store.shield.applicationCategories = nil
        store.shield.webDomains = nil
        store.shield.webDomainCategories = nil
    }
    /// Schutz an oder aus, je nach Modus und Uhrzeit. Während einer Freigabe („Trotzdem öffnen“) bleibt er aus.
    static func refresh(_ date: Date = Date()) { if shouldShield(date) && !unlocked(date) { apply() } else { clear() } }

    // MARK: Fokus-Bootsfahrt: Apps sind gesperrt, „Trotzdem öffnen“ bringt das Boot in Seenot (2× = gekentert)

    static let boat = DeviceActivityName("offland.shield.boat")
    static func boatOn(_ date: Date = Date()) -> Bool {
        guard let u = defaults?.object(forKey: "boatUntil") as? Double else { return false }
        return date.timeIntervalSince1970 < u
    }
    static var boatBreaks: Int { defaults?.integer(forKey: "boatBreaks") ?? 0 }
    static func boatLeftMinutes(_ date: Date = Date()) -> Int {
        guard let u = defaults?.object(forKey: "boatUntil") as? Double else { return 0 }
        return max(1, Int(ceil((u - date.timeIntervalSince1970) / 60)))
    }
    /// Boot legt ab: bis `until` (Sekunden seit 1970) schützen. Ein Zeitplan bis zum Ende schaltet den Schutz danach
    /// auch dann wieder aus, wenn OffLand geschlossen ist (Apple verlangt dafür mindestens 15 Minuten).
    static func startBoat(until: Double) {
        defaults?.set(until, forKey: "boatUntil"); defaults?.set(0, forKey: "boatBreaks")
        // Kürzere Fahrten (z. B. spät zugestiegen): Zeitplan trotzdem 15 Minuten, am Ende ist das Boot dann längst zurück
        let c = DeviceActivityCenter(), cal = Calendar.current, now = Date(), end = Date(timeIntervalSince1970: max(until, now.timeIntervalSince1970 + 15 * 60 + 5))
        c.stopMonitoring([boat])
        let parts: Set<Calendar.Component> = [.hour, .minute, .second]
        try? c.startMonitoring(boat, during: DeviceActivitySchedule(intervalStart: cal.dateComponents(parts, from: now),
                                                                   intervalEnd: cal.dateComponents(parts, from: end), repeats: false))
        refresh()
    }
    static func endBoat() {
        defaults?.removeObject(forKey: "boatUntil")
        DeviceActivityCenter().stopMonitoring([boat])
        refresh()
    }
    @discardableResult static func boatBreak() -> Int {
        let n = boatBreaks + 1; defaults?.set(n, forKey: "boatBreaks"); return n
    }

    // MARK: Pro App mitzählen (Schlüssel aus dem Token, OffLand erfährt nie, welche App es ist)

    static func tokenKey<T: Encodable>(_ t: T?) -> String? {
        guard let t = t, let d = try? JSONEncoder().encode(t) else { return nil }
        var h: UInt64 = 1469598103934665603
        for b in d { h = (h ^ UInt64(b)) &* 1099511628211 }
        return String(h, radix: 36)
    }
    private static func appCounts() -> [String: Int] {
        guard let d = defaults?.dictionary(forKey: "appOpens"), d["day"] as? String == dayKey() else { return [:] }
        return d["c"] as? [String: Int] ?? [:]
    }
    static func appOpens(_ key: String?) -> Int { key.flatMap { appCounts()[$0] } ?? 0 }
    static func countApp(_ key: String?) {
        guard let key = key else { return }
        var c = appCounts(); c[key, default: 0] += 1
        defaults?.set(["day": dayKey(), "c": c], forKey: "appOpens")
    }

    // MARK: Freigabe nach „Trotzdem öffnen“
    /// Jede weitere Freigabe am Tag wird kürzer: volle Zeit, dann zwei Drittel, dann ein Drittel (mindestens 1 Minute)
    static func unlockFor(opens n: Int) -> Int {
        let f = [1.0, 2.0 / 3, 1.0 / 3][min(max(n, 0), 2)]
        return max(1, Int((Double(unlockMinutes) * f).rounded()))
    }
    static var nextUnlock: Int { unlockFor(opens: today("open")) }
    static var currentUnlock: Int { let v = defaults?.integer(forKey: "shieldUnlockMin") ?? 0; return v > 0 ? v : unlockMinutes }
    // iOS meldet den Zähler für die freigegebenen Minuten manchmal sofort nach dem Start (bekannter DeviceActivity-Fehler).
    // Darum merken wir uns, seit wann und bis wann freigegeben ist, und schalten in dieser Zeit nichts wieder ein.
    static var unlockAt: Date? { (defaults?.object(forKey: "shieldUnlockAt") as? Double).map { Date(timeIntervalSince1970: $0) } }
    static func unlocked(_ date: Date = Date()) -> Bool {
        guard let u = defaults?.object(forKey: "shieldUnlockUntil") as? Double else { return false }
        return date.timeIntervalSince1970 < u
    }
    /// Die freigegebenen Minuten sind wirklich um (nicht die verfrühte Meldung): Freigabe beenden
    static func relockIfDue(_ date: Date = Date()) -> Bool {
        if let at = unlockAt, date.timeIntervalSince(at) < Double(currentUnlock) * 60 - 20 { return false }
        endUnlock(); return true
    }
    static func endUnlock() {
        defaults?.removeObject(forKey: "shieldUnlockAt"); defaults?.removeObject(forKey: "shieldUnlockUntil")
    }

    /// Abendmodus: Apple startet und beendet ihn über einen täglichen Zeitplan (Monitor-Erweiterung)
    static func scheduleEvening(_ on: Bool) {
        let c = DeviceActivityCenter()
        c.stopMonitoring([evening])
        guard on else { return }
        try? c.startMonitoring(evening, during: DeviceActivitySchedule(
            intervalStart: DateComponents(hour: eveningHour, minute: 0),
            intervalEnd: DateComponents(hour: 23, minute: 59),
            repeats: true))
    }

    /// „Trotzdem öffnen“: Schutz kurz aufheben und nach X Minuten Nutzung (spätestens nach 15 Minuten) wieder anschalten.
    /// Apple verlangt für Zeitpläne mindestens 15 Minuten, darum zählt die Nutzung als Ereignis darin.
    static func unlockForAWhile(_ minutes: Int? = nil) {
        clear()
        guard let s = selection() else { return }
        let mins = minutes ?? unlockMinutes
        defaults?.set(mins, forKey: "shieldUnlockMin")
        let now = Date(), cal = Calendar.current
        let end = now.addingTimeInterval(Double(max(15, mins + 1)) * 60)
        defaults?.set(now.timeIntervalSince1970, forKey: "shieldUnlockAt")
        defaults?.set(end.timeIntervalSince1970, forKey: "shieldUnlockUntil")
        let parts: Set<Calendar.Component> = [.hour, .minute, .second]
        let schedule = DeviceActivitySchedule(intervalStart: cal.dateComponents(parts, from: now),
                                              intervalEnd: cal.dateComponents(parts, from: end), repeats: false)
        let event = DeviceActivityEvent(applications: s.applicationTokens, categories: s.categoryTokens,
                                        webDomains: s.webDomainTokens, threshold: DateComponents(minute: mins))
        let c = DeviceActivityCenter()
        c.stopMonitoring([relock])
        do { try c.startMonitoring(relock, during: schedule, events: [DeviceActivityEvent.Name("relock"): event]) }
        catch {   // ohne Zeitplan (z. B. kurz vor Mitternacht): Freigabe nur bis zum Ende der Minuten, dann beim nächsten refresh wieder schützen
            defaults?.set(now.addingTimeInterval(Double(mins) * 60).timeIntervalSince1970, forKey: "shieldUnlockUntil")
        }
    }

    // MARK: Zähler pro Tag

    static func dayKey(_ date: Date = Date()) -> String {
        let f = DateFormatter()
        f.calendar = Calendar(identifier: .gregorian)
        f.locale = Locale(identifier: "en_US_POSIX")
        f.timeZone = TimeZone.current
        f.dateFormat = "yyyy-MM-dd"
        return f.string(from: date)
    }
    /// kind: "res" = widerstanden, "open" = trotzdem geöffnet
    @discardableResult static func count(_ kind: String) -> Int {
        let k = "sh_\(kind)_" + dayKey(), v = (defaults?.integer(forKey: k) ?? 0) + 1
        defaults?.set(v, forKey: k)
        return v
    }
    static func today(_ kind: String, day: String? = nil) -> Int { defaults?.integer(forKey: "sh_\(kind)_" + (day ?? dayKey())) ?? 0 }

    // MARK: Texte (Namen der Bewohner kommen aus der App)

    struct Info: Codable {
        var lang: String? = nil
        var names: [String]? = nil
        var pet: String? = nil
    }
    static func info() -> Info {
        guard let s = defaults?.string(forKey: "shieldInfo"), let d = s.data(using: .utf8),
              let i = try? JSONDecoder().decode(Info.self, from: d) else { return Info() }
        return i
    }
    static var english: Bool { !(info().lang ?? (Locale.preferredLanguages.first ?? "de")).hasPrefix("de") }

    private static func someone(_ i: Info, _ seed: Int) -> String {
        let names = (i.names ?? []).filter { !$0.isEmpty }
        if names.isEmpty { return english ? "Someone on your island" : "Jemand auf deiner Insel" }
        return names[seed % names.count]
    }

    /// Wer im Schutz spricht: immer Lucifer (frech, schwarzer Humor) oder Mr. Bay (emotional, Verantwortung,
    /// „lass mich nicht allein“). Wechselt mit jedem Versuch, der Tag verschiebt den Anfang.
    /// Gleiche Texte in der Web-Vorschau (js/app.js, shieldMsg).
    static func lucLines(_ en: Bool, _ a: String) -> [String] {
        en ? ["“I have nine lives. You have one. And you're scrolling it away.”",
              "“Put it down. Or I'll push it off the table. You know I will.”",
              "“Your thumb has walked further today than you have.”",
              "“Your gravestone is ready: ‘Was only online for a minute.’”",
              "“Go ahead, open it. I'll watch. With popcorn.”",
              "“One more video and I inherit your deck chair.”",
              "“I told the shark you're coming for a swim. Don't let him down.”",
              "“\(a)? Again? I'm disappointed. And a little impressed.”"]
           : ["„Ich hab neun Leben. Du hast eins. Und das scrollst du gerade weg.“",
              "„Leg es weg. Sonst schubs ich es vom Tisch. Du weißt, ich mach das.“",
              "„Dein Daumen ist heute weiter gelaufen als du.“",
              "„Dein Grabstein steht schon: ‚War nur kurz online.‘“",
              "„Mach ruhig auf. Ich schau zu. Mit Popcorn.“",
              "„Noch ein Video, und ich erbe deinen Liegestuhl.“",
              "„Ich hab dem Hai gesagt, du kommst gleich schwimmen. Enttäusch ihn nicht.“",
              "„\(a)? Schon wieder? Ich bin enttäuscht. Und ein bisschen beeindruckt.“"]
    }
    static func bayLines(_ en: Bool, _ n: String) -> [String] {
        en ? ["“\(n) and I are saving you a spot on the pier.”",
              "“I'm sitting all alone on the pier. Are you coming back?”",
              "“The island needs you. And honestly, so do I.”",
              "“I lit the campfire just for you.”",
              "“You promised to look after us today.”",
              "“I'm not angry. Just a little sad.”",
              "“Who's going to water the palm tree while you're in here?”",
              "“Every minute in here is a minute missing on our island.”"]
           : ["„\(n) und ich halten dir am Steg einen Platz frei.“",
              "„Ich sitz hier ganz allein am Steg. Kommst du zurück?“",
              "„Die Insel braucht dich. Und ich, ehrlich gesagt, auch.“",
              "„Ich hab das Lagerfeuer extra für dich angemacht.“",
              "„Du hast versprochen, heute auf uns aufzupassen.“",
              "„Ich bin nicht böse. Nur ein bisschen traurig.“",
              "„Wer gießt die Palme, wenn du hier drin bist?“",
              "„Jede Minute hier drin fehlt uns auf der Insel.“"]
    }
    static var daySeed: Int { Int(Date().timeIntervalSince1970 / 86400) }

    /// „Zweites Mal“, „Drittes Mal“ … für Lucifers Strichliste
    static func ordinal(_ k: Int, _ en: Bool) -> String {
        if en { let w = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth"]; return k >= 1 && k <= 10 ? w[k - 1] : "\(k)th" }
        let w = ["Erstes", "Zweites", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebtes", "Achtes", "Neuntes", "Zehntes"]
        return k >= 1 && k <= 10 ? w[k - 1] : "\(k)."
    }
    static func countLines(_ en: Bool, _ k: Int) -> [String] {
        let o = ordinal(k, en)
        return en ? ["“\(o) time today. I'm counting, darling.”", "“\(o) time. I've started making tally marks on the wall.”",
                     "“\(o) time today. The shark asks if he should pick you up.”"]
                  : ["„\(o) Mal heute. Ich zähl mit, Schätzchen.“", "„\(o) Mal. Ich mach schon Striche an die Wand.“",
                     "„\(o) Mal heute. Der Hai fragt, ob er dich abholen soll.“"]
    }
    static func boatLines(_ luc: Bool, _ en: Bool, _ breaks: Int) -> String {
        if breaks >= 2 { return luc ? (en ? "“The boat already capsized. I just watched. With popcorn.”" : "„Das Boot ist schon gekentert. Ich hab zugeschaut. Mit Popcorn.“")
                                    : (en ? "“The catch is gone. But we're still waiting for you on the pier.”" : "„Der Fang ist weg. Aber wir warten trotzdem am Steg auf dich.“") }
        if breaks == 1 { return luc ? (en ? "“One more time and the catch goes overboard. I'd love to see that.”" : "„Noch einmal, und der Fang geht über Bord. Das würd ich gern sehen.“")
                                    : (en ? "“The boat is still rocking. Please don't do that to us again.”" : "„Das Boot schwankt noch. Bitte tu uns das nicht noch mal an.“") }
        return luc ? (en ? "“Your boat is out at sea. Open this and I'll watch it sink.”" : "„Dein Boot ist draußen. Mach auf, und ich seh zu, wie es sinkt.“")
                   : (en ? "“Your boat is out fishing! If you open this, it gets into distress.”" : "„Dein Boot ist draußen beim Fischen! Öffnest du jetzt, gerät es in Seenot.“")
    }

    static func message(app: String?, key: String? = nil) -> (title: String, subtitle: String, luc: Bool) {
        let i = info(), en = english, res = today("res"), tries = res + today("open")
        let n = someone(i, tries), pet = i.pet ?? "Lucifer"
        let a = (app?.isEmpty == false) ? app! : (en ? "this app" : "diese App")
        let seed = tries + daySeed, luc = seed % 2 == 1, k = seed / 2
        let opens = appOpens(key)
        let who = luc ? pet : "Mr. Bay"
        defaults?.set(luc ? "luc" : "bay", forKey: "shieldWho")   // die Dank-Mitteilung kommt vom selben Sprecher
        if boatOn() {
            let left = boatLeftMinutes()
            return (boatLines(luc, en, boatBreaks), "\(who) · " + (en ? "focus trip: \(left) min left" : "Fokus-Fahrt noch \(left) Min."), luc)
        }
        // Ab dem zweiten Öffnen derselben App führt Lucifer Strichliste
        let lines = luc && opens >= 1 ? countLines(en, opens + 1) : luc ? lucLines(en, a) : bayLines(en, n)
        let tail = opens > 0 ? (en ? "\(a) opened \(opens)× today" : "\(a) heute schon \(opens)× geöffnet")
                 : res > 0 ? (en ? "resisted \(res)× today" : "heute schon \(res)× widerstanden")
                           : (en ? "better put your phone down" : "leg dein Handy lieber weg")
        return (lines[k % lines.count], "\(who) · \(tail)", luc)
    }

    /// Mitteilung nach „Trotzdem öffnen“ während der Bootsfahrt
    static func distress(_ n: Int) -> (title: String, body: String) {
        let en = english
        if n >= 2 { return (en ? "Capsized 🌊" : "Gekentert 🌊", en ? "Mr. Bay: The boat capsized, the catch is gone. Come back, we'll try again." : "Mr. Bay: Das Boot ist gekentert, der Fang ist weg. Komm zurück, wir versuchen es noch mal.") }
        return (en ? "Boat in distress ⛵" : "Seenot ⛵", en ? "Mr. Bay: The boat is rocking! One more time and the catch goes overboard." : "Mr. Bay: Das Boot schwankt! Noch einmal, und der Fang geht über Bord.")
    }

    /// Mitteilung nach „App schließen“: Mr. Bay dankt gerührt, Lucifer ist fast beeindruckt
    static func thanks(_ res: Int) -> (title: String, body: String) {
        let en = english, pet = info().pet ?? "Lucifer"
        if (defaults?.string(forKey: "shieldWho") ?? "bay") == "bay" {
            let b = en ? ["Thank you for staying. \(res)× resisted today. 💛", "You came back! The island can breathe again. 💛", "I knew I could count on you. \(res)× today. 💛"]
                       : ["Danke, dass du geblieben bist. Heute schon \(res)× widerstanden. 💛", "Du bist zurück! Die Insel atmet auf. 💛", "Ich wusste, auf dich ist Verlass. Heute \(res)×. 💛"]
            return ("Mr. Bay", b[res % b.count])
        }
        let l = en ? ["Hm. \(res)× resisted. I'm almost impressed. Almost.", "Fine. The shark gets the day off.", "Okay, you're still alive. \(res)× resisted."]
                   : ["Hm. \(res)× widerstanden. Ich bin fast beeindruckt. Fast.", "Na gut. Der Hai hat heute frei.", "Okay, du lebst noch. \(res)× widerstanden."]
        return (pet, l[res % l.count])
    }
}
