# Changelog

## 1.7.0

- **ShieldNet:** an optional safety net for web apps, with a private traffic panel at `/shieldnet`. Add it with `/security shieldnet`.
- **Fewer false alarms:** everyday words such as "the token is already set", and ordinary code such as type definitions, are no longer treated as secrets. Product names such as `name: 'Oolong'` are no longer taken for people. Password settings are as strict as before.
- **Out of your way while you build:** Claude can test your app on `localhost` with stand-ins and made-up passwords, and can save files that merely mention tools such as `curl`. Real protected values still cannot be sent anywhere, not even to `localhost`.
- **`/shieldvault allow <word>`** stops hiding a word that is not a secret. Only you can run it.
- **`/security launch-check`:** a review of a web app before it goes live.
- A link in the band to the ShieldVault website, plus guides, troubleshooting and a security policy.

## 1.6.2

- New padlock shield icon.
