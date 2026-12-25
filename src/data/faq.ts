import { server, hasDiscord } from '../config/server';

const { ip, javaVersion, bedrockPort, hearts } = server;
const help = hasDiscord ? 'Ask on our Discord.' : 'Our Discord invite will be posted in the community section.';

/** Answers are plain text. Keep them to confirmed facts. */
export const faq: { q: string; a: string }[] = [
  { q: 'What is Pesto SMP?', a: 'A Minecraft Lifesteal survival multiplayer server. You gather, build and team up like in any survival world, but fighting other players puts hearts on the line.' },
  { q: 'What is Lifesteal?', a: `A game mode where defeating another player lets you take health from them. You start with ${hearts.start} hearts and can reach ${hearts.max}.` },
  { q: 'Can I lose all my hearts?', a: `Not through heart stealing: it cannot take you below ${hearts.floor} hearts. Hearts can also be crafted.` },
  { q: 'Which versions are supported?', a: `Java Edition players should use ${javaVersion}. Bedrock Edition is supported too; Bedrock uses its own version numbers, so keep your game up to date.` },
  { q: 'Can Java and Bedrock players play together?', a: 'Yes. Both editions join the same Pesto SMP server.' },
  { q: 'Can cracked (offline-mode) Java players join?', a: 'Yes. You protect your name on the server with /register and /login.' },
  { q: 'What is the server IP?', a: `${ip}. Java players only need the address. Bedrock players also need a port${bedrockPort ? `: ${bedrockPort}.` : ', which is not published on this site yet.'}` },
  { q: 'How do I register?', a: 'On your first join, type /register followed by a new password twice, for example /register <password> <password>. Replace both placeholders with the same password and leave out the angle brackets.' },
  { q: 'How do I log in?', a: 'On later visits, type /login followed by your password.' },
  { q: 'Can I log in automatically?', a: 'Owners of a paid Java account can turn on automatic login with FastLogin. Cracked clients keep using /login. See the FastLogin guide above for the steps.' },
  { q: 'What should I do if I cannot connect?', a: `Check that the address is exactly ${ip}. On Java, check you are running ${javaVersion}. On Bedrock, update the game and check the port. If it still fails, note the error message and report it. ${help}` },
  { q: 'Where can I report a bug?', a: `In our Discord. Say what you were doing, what happened, your edition and version, and add a screenshot if you can. ${help}` },
  { q: 'Where can I get help?', a: `Start with the joining guide on this page. For anything else: ${help}` },
];
