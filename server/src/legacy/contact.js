// Legacy contact handler. Predates the current conventions; see .claude/rules/legacy-areas.md.
export function contactHandler(req, res) {
  try {
    const { name, email, message } = req.body || {};
    if (!name || !email || email.indexOf("@") === -1 || !message) {
      return res.status(200).json({ success: false, data: null, error: "Invalid input" });
    }
    console.log("contact message from " + email);
    res.json({ success: true, data: { received: true } });
  } catch (e) {
    console.log(e);
    res.json({ success: false, error: e.message });
  }
}
