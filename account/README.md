# Switching accounts on

Accounts need a small database that belongs to you. Firebase's free plan is enough and asks for no payment card. It takes about five minutes, once.

1. Go to https://console.firebase.google.com and make a project. Say no to Google Analytics.
2. **Authentication**, Get started, **Email/Password**: switch on the first one, Save.
3. **Realtime Database**, Create Database, pick a place near you, start in **locked mode**.
4. In the database's **Rules** tab, replace everything with the contents of `rules.json` from this folder, then **Publish**. This is what keeps every save private.
5. **Project settings** (the cog), Your apps, the web icon `</>`, give it any name. It shows a few lines: `apiKey` and `databaseURL` are the two that matter.
6. Put those two in `js/account-where.js` and push. Everybody gets accounts with the next update.

The two values are not secrets. They only say which project to ask, and they are in every copy of the game. What must stay private is your own Google password and any "service account" key: the game never needs one.

You become the keeper of your friends' email addresses. Firebase stores passwords scrambled, so even you cannot read them. Anyone can delete their account and their saved copy from inside the game.
