/**
 * Everything you are likely to edit about the server lives here.
 * Save the file and rebuild: every section of the site updates from these values.
 */
export const server = {
  name: 'Pesto SMP',
  ip: 'mc.pestosmp.qd.je',
  javaVersion: '26.3',

  /**
   * Address used ONLY to ask mcstatus.io whether the server is up. It is never shown to visitors:
   * the advertised address is `ip` above. Change this one value to switch what is checked.
   */
  statusAddress: 'pestosmp.aternos.me',

  /**
   * FILL IN: your Bedrock port as a number, e.g. 12345.
   * While this is null the site says the port is not published yet.
   */
  bedrockPort: 53670,

  /** Only change this if Bedrock players use a different address than Java. */
  bedrockAddress: 'mc.pestosmp.qd.je',

  /**
   * FILL IN: your Discord invite, e.g. 'https://discord.gg/abc123'.
   * While this is empty, Discord buttons lead to the community section,
   * which says the invite is coming soon.
   */
  discordUrl: 'https://discord.gg/v2JFnYG3A',

  /** Lifesteal heart rules (taken from the project README). */
  hearts: { start: 10, max: 20, floor: 5 },
};

export const hasDiscord = /^https:\/\//.test(server.discordUrl);
export const discordHref = '/#community';
