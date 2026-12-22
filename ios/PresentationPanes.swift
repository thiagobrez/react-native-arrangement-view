import UIKit

/// Opens sheets and alerts over the pane an arrangement names in `presentationPane`.
///
/// UIKit decides where a presentation goes from the window, not from the view
/// that asked for it, and React Native presents from the window's root. So every
/// presentation is looked at on its way in: a sheet takes the pane's side through
/// `preferredPlacement`, and an alert shown in a window of its own, as React
/// Native's `Alert` does, gets that window's frame set to the pane.
enum PresentationPanes {
  private static let hosts = NSHashTable<RNArrangementHost>.weakObjects()
  private static var hooked = false

  static func track(_ host: RNArrangementHost) {
    guard host.presentationPane != "auto", host.window != nil else {
      hosts.remove(host)
      return
    }
    hosts.add(host)
    hookPresentations()
  }

  fileprivate static func place(_ presented: UIViewController, from presenter: UIViewController) {
    guard let window = presenter.viewIfLoaded?.window, let scene = window.windowScene,
      let pane = hosts.allObjects.lazy
        .filter({ $0.window?.windowScene === scene })
        .compactMap({ $0.presentationTarget() }).first,
      let paneWindow = pane.window
    else { return }

    if let alert = presented as? UIAlertController {
      // An alert in the app's own window would need the whole window moved.
      guard alert.preferredStyle == .alert, window !== paneWindow, window.windowLevel > .normal else { return }
      window.frame = pane.convert(pane.bounds, to: nil)
        .offsetBy(dx: paneWindow.frame.minX, dy: paneWindow.frame.minY)
      return
    }

    guard #available(iOS 27.0, *) else { return }
    guard window === paneWindow, !(presented is UIActivityViewController),
      [.automatic, .pageSheet, .formSheet].contains(presented.modalPresentationStyle),
      let sheet = presented.sheetPresentationController,
      sheet.sourceView == nil, sheet.preferredPlacement == .automatic
    else { return }
    let onRight = pane.convert(pane.bounds, to: nil).midX > paneWindow.bounds.midX
    let rightToLeft = paneWindow.effectiveUserInterfaceLayoutDirection == .rightToLeft
    sheet.preferredPlacement = onRight != rightToLeft ? .trailing : .leading
  }

  private static func hookPresentations() {
    guard !hooked else { return }
    hooked = true
    let type = UIViewController.self
    guard
      let original = class_getInstanceMethod(type, #selector(UIViewController.present(_:animated:completion:))),
      let replacement = class_getInstanceMethod(type, #selector(UIViewController.arrangement_present(_:animated:completion:)))
    else { return }
    method_exchangeImplementations(original, replacement)
  }
}

extension UIViewController {
  @objc fileprivate func arrangement_present(
    _ presented: UIViewController, animated: Bool, completion: (() -> Void)? = nil
  ) {
    PresentationPanes.place(presented, from: self)
    // The implementations are exchanged, so this calls UIKit's present.
    arrangement_present(presented, animated: animated, completion: completion)
  }
}
