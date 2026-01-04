import dotenv from "dotenv";
dotenv.config();
// node telegram.js
// await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/setMyCommands`, {
//   method: "POST",
//   headers: { "Content-Type": "application/json" },
//   body: JSON.stringify({
//     commands: [
//       // { command: "start", description: "Start interacting with the bot" },
//       { command: "help", description: "Get help and support" },
//       { command: "addexpense", description: "Add a new expense" },
//       { command: "addincome", description: "Add a new income" },
//       // { command: "viewexpenses", description: "View your expenses" },
//       // { command: "setbudget", description: "Set a budget" }
//     ]
//   })
// });


// await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/setChatMenuButton`, {
//   method: "POST",
//   headers: { "Content-Type": "application/json" },
//   body: JSON.stringify({
//     menu_button: {
//       type: "web_app",
//       text: "Open Dashboard",
//       web_app: {
//         url: "https://expenselizer.com"
//       }
//     }
//   })
// });


// await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/deleteWebhook`, {
//   method: "POST"
// });

await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/setWebhook`, {
  method: "POST",
  body: JSON.stringify({
    url: `https://giving-frankly-foxhound.ngrok-free.app/api/v1/webhooks/telegram`,
  }),
}).then(res => res.json()).then(console.log).catch(console.error);