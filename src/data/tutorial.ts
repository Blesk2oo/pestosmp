import { server, hasDiscord } from '../config/server';

export type Screen =
  | 'j-launcher' | 'j-title' | 'j-servers' | 'j-add' | 'j-address' | 'j-done'
  | 'b-title' | 'b-play' | 'b-servers' | 'b-add' | 'b-address' | 'b-done';

export type Step = { screen: Screen; title: string; body: string; alt: string };

export const javaSteps: Step[] = [
  { screen: 'j-launcher', title: `Pick version ${server.javaVersion}`, body: `Open the Minecraft Launcher, choose Java Edition and make sure version ${server.javaVersion} is selected.`, alt: `Launcher with version ${server.javaVersion} selected beside the Play button` },
  { screen: 'j-title', title: 'Open Multiplayer', body: 'Start the game. On the title screen, click Multiplayer.', alt: 'Title screen with the Multiplayer button highlighted' },
  { screen: 'j-servers', title: 'Choose Add Server', body: 'At the bottom of your server list, click Add Server.', alt: 'Server list with the Add Server button highlighted' },
  { screen: 'j-add', title: 'Enter the address', body: `Name it Pesto SMP and type ${server.ip} into Server Address.`, alt: `Add server form with the address ${server.ip} filled in` },
  { screen: 'j-address', title: 'Save and join', body: 'Click Done, select Pesto SMP in the list, then click Join Server.', alt: 'Server list with Pesto SMP selected and Join Server highlighted' },
  { screen: 'j-done', title: 'You are in', body: 'First time here? Register an account with the command below before you set off.', alt: 'In-game view with a chat prompt to type the register command' },
];

export const bedrockSteps: Step[] = [
  { screen: 'b-title', title: 'Open Minecraft and press Play', body: 'Update Minecraft Bedrock first, then select Play on the main menu.', alt: 'Bedrock main menu with the Play button highlighted' },
  { screen: 'b-play', title: 'Open the Servers tab', body: 'At the top of the Play screen, switch to Servers.', alt: 'Play screen with the Servers tab highlighted' },
  { screen: 'b-servers', title: 'Choose Add Server', body: 'Scroll the server list and select Add Server.', alt: 'Servers tab with the Add Server button highlighted' },
  { screen: 'b-add', title: 'Enter address and port', body: server.bedrockPort ? `Address ${server.bedrockAddress}, port ${server.bedrockPort}.` : `Address ${server.bedrockAddress}. Pesto's Bedrock port is not published here yet, ${hasDiscord ? 'so check Discord for it before you save.' : 'and you need it to connect. It will appear here once it is announced.'}`, alt: 'Add server form with name, address and port fields' },
  { screen: 'b-address', title: 'Connect', body: 'Save the server, select it in the list and join.', alt: 'Server list with Pesto SMP ready to join' },
  { screen: 'b-done', title: 'You are in', body: 'If the chat asks you to register or log in, use the commands below.', alt: 'In-game view with a chat prompt to register' },
];
