"""Installs the Propzuri account email templates into Supabase Auth.
Run from the listings folder:  python supabase/email-templates/install-templates.py
Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_ACCESS_TOKEN in .env.local."""
import json, pathlib, re, urllib.request

HERE = pathlib.Path(__file__).parent
env = {}
for line in (HERE.parent.parent / ".env.local").read_text(encoding="utf-8").splitlines():
    m = re.match(r"^([A-Z0-9_]+)=(.*)$", line.strip())
    if m:
        env[m.group(1)] = m.group(2).strip().strip('"')
ref = re.match(r"https://([^.]+)\.", env["NEXT_PUBLIC_SUPABASE_URL"]).group(1)

# Supabase setting name -> (file, subject line)
TEMPLATES = {
    "confirmation": ("confirm-signup.html", "Confirm your Propzuri account"),
    "recovery": ("reset-password.html", "Reset your Propzuri password"),
    "magic_link": ("magic-link.html", "Your Propzuri log-in link"),
    "email_change": ("change-email.html", "Confirm your new email address"),
    "invite": ("invite.html", "You're invited to Propzuri"),
    "reauthentication": ("reauthentication.html", "Your Propzuri confirmation code"),
}
body = {}
for key, (file, subject) in TEMPLATES.items():
    body[f"mailer_subjects_{key}"] = subject
    body[f"mailer_templates_{key}_content"] = (HERE / file).read_text(encoding="utf-8")

req = urllib.request.Request(
    f"https://api.supabase.com/v1/projects/{ref}/config/auth",
    data=json.dumps(body).encode(),
    headers={"Authorization": "Bearer " + env["SUPABASE_ACCESS_TOKEN"], "Content-Type": "application/json",
             "User-Agent": "propzuri-setup"},
    method="PATCH",
)
after = json.load(urllib.request.urlopen(req, timeout=60))
for key, (file, subject) in TEMPLATES.items():
    ok = after.get(f"mailer_subjects_{key}") == subject and "propzuri-logo.png" in (after.get(f"mailer_templates_{key}_content") or "")
    print(f"{'OK  ' if ok else 'FAIL'} {key}: {after.get(f'mailer_subjects_{key}')}")
