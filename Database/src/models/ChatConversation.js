module.exports = (sequelize, DataTypes) => {
  const ChatConversation = sequelize.define('ChatConversation', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
    title: { type: DataTypes.STRING(255), allowNull: true },
    messageCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'message_count' },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'updated_at' }
  }, {
    tableName: 'chat_conversations',
    timestamps: true,
    underscored: true
  });
  return ChatConversation;
};

