require('dotenv').config();
const {
  Client,
  GatewayIntentBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionsBitField,
  ChannelType
} = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages
  ]
});

client.once('ready', () => {
  console.log(`✅ Connecté en tant que ${client.user.tag}`);
});

/* 🔹 AUTO ROLE */
client.on('guildMemberAdd', async member => {
  const role = member.guild.roles.cache.get(process.env.AUTO_ROLE_ID);
  if (role) {
    member.roles.add(role).catch(console.error);
  }
});

/* 🔹 MESSAGE POUR CRÉER UN TICKET */
client.on('interactionCreate', async interaction => {
  if (!interaction.isButton()) return;

  if (interaction.customId === 'create_ticket') {
    const channel = await interaction.guild.channels.create({
      name: `ticket-${interaction.user.username}`,
      type: ChannelType.GuildText,
      parent: process.env.TICKET_CATEGORY_ID,
      permissionOverwrites: [
        {
          id: interaction.guild.id,
          deny: [PermissionsBitField.Flags.ViewChannel]
        },
        {
          id: interaction.user.id,
          allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages]
        }
      ]
    });

    await channel.send(`🎫 Ticket de ${interaction.user}`);
    await interaction.reply({ content: '✅ Ticket créé !', ephemeral: true });
  }
});

/* 🔹 COMMANDE POUR ENVOYER LE BOUTON */
client.on('messageCreate', async message => {
  if (message.content === '!ticket') {
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('create_ticket')
        .setLabel('🎫 Ouvrir un ticket')
        .setStyle(ButtonStyle.Primary)
    );

    message.channel.send({
      content: 'Clique pour ouvrir un ticket',
      components: [row]
    });
  }
});

client.login(process.env.TOKEN);
