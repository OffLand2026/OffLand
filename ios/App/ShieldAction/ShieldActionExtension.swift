import ManagedSettings
import UserNotifications

/// Was die Knöpfe im Insel-Schutz tun.
/// „App schließen“: zählt als widerstanden, schließt die App und schickt einen kleinen Dank (von Mr. Bay oder Lucifer).
/// „Trotzdem öffnen“: zählt mit (auch pro App), gibt die Apps für ein paar Minuten Nutzung frei, jedes weitere Mal am Tag kürzer.
/// Während der Fokus-Bootsfahrt gerät das Boot dabei in Seenot, beim zweiten Mal kentert es.
class ShieldActionExtension: ShieldActionDelegate {
    override func handle(action: ShieldAction, for application: ApplicationToken, completionHandler: @escaping (ShieldActionResponse) -> Void) {
        respond(action, IslandShield.tokenKey(application), completionHandler)
    }
    override func handle(action: ShieldAction, for webDomain: WebDomainToken, completionHandler: @escaping (ShieldActionResponse) -> Void) {
        respond(action, IslandShield.tokenKey(webDomain), completionHandler)
    }
    override func handle(action: ShieldAction, for category: ActivityCategoryToken, completionHandler: @escaping (ShieldActionResponse) -> Void) {
        respond(action, IslandShield.tokenKey(category), completionHandler)
    }

    private func respond(_ action: ShieldAction, _ key: String?, _ done: @escaping (ShieldActionResponse) -> Void) {
        switch action {
        case .primaryButtonPressed:
            let n = IslandShield.count("res")
            thank(n)
            done(.close)
        case .secondaryButtonPressed:
            if !IslandShield.unlocked() {                  // mehrfaches Tippen zählt nur einmal
                let mins = IslandShield.nextUnlock         // jede weitere Freigabe am Tag wird kürzer
                IslandShield.count("open"); IslandShield.countApp(key)
                if IslandShield.boatOn() { distress(IslandShield.boatBreak()) }
                IslandShield.unlockForAWhile(mins)
            } else { IslandShield.unlockForAWhile(IslandShield.currentUnlock) }
            done(.defer)
        @unknown default:
            done(.close)
        }
    }

    /// Seenot oder gekentert: Mr. Bay meldet sich
    private func distress(_ n: Int) {
        guard n <= 2 else { return }
        let c = UNMutableNotificationContent(), m = IslandShield.distress(n)
        c.title = m.title; c.body = m.body; c.sound = .default; c.threadIdentifier = "offland.shield"
        UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: "offland.shield.boat\(n)", content: c,
                                                                     trigger: UNTimeIntervalNotificationTrigger(timeInterval: 1, repeats: false)))
    }

    /// Mitteilung: ein Tipp darauf öffnet OffLand
    private func thank(_ n: Int) {
        // höchstens eine Dank-Mitteilung pro Minute (nie mehrere hintereinander)
        let d = IslandShield.defaults, now = Date().timeIntervalSince1970
        if let last = d?.object(forKey: "shieldThankAt") as? Double, now - last < 60 { return }
        d?.set(now, forKey: "shieldThankAt")
        let c = UNMutableNotificationContent()
        let m = IslandShield.thanks(n)
        c.title = m.title
        c.body = m.body
        c.sound = .default
        c.threadIdentifier = "offland.shield"
        let r = UNNotificationRequest(identifier: "offland.shield.thanks", content: c,
                                      trigger: UNTimeIntervalNotificationTrigger(timeInterval: 1, repeats: false))
        UNUserNotificationCenter.current().add(r)
    }
}
