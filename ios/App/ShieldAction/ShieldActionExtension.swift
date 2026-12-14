import ManagedSettings
import UserNotifications

/// Was die Knöpfe im Insel-Schutz tun.
/// „App schließen“: zählt als widerstanden, schließt die App und schickt einen kleinen Dank (von Mr. Bay oder Lucifer).
/// „Trotzdem öffnen“: zählt mit, gibt die Apps für ein paar Minuten Nutzung frei.
class ShieldActionExtension: ShieldActionDelegate {
    override func handle(action: ShieldAction, for application: ApplicationToken, completionHandler: @escaping (ShieldActionResponse) -> Void) {
        respond(action, completionHandler)
    }
    override func handle(action: ShieldAction, for webDomain: WebDomainToken, completionHandler: @escaping (ShieldActionResponse) -> Void) {
        respond(action, completionHandler)
    }
    override func handle(action: ShieldAction, for category: ActivityCategoryToken, completionHandler: @escaping (ShieldActionResponse) -> Void) {
        respond(action, completionHandler)
    }

    private func respond(_ action: ShieldAction, _ done: @escaping (ShieldActionResponse) -> Void) {
        switch action {
        case .primaryButtonPressed:
            let n = IslandShield.count("res")
            thank(n)
            done(.close)
        case .secondaryButtonPressed:
            if !IslandShield.unlocked() { IslandShield.count("open") }   // mehrfaches Tippen zählt nur einmal
            IslandShield.unlockForAWhile()
            done(.defer)
        @unknown default:
            done(.close)
        }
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
