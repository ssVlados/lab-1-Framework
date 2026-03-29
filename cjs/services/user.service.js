// було:
// const userController = require('../controllers/user.controller');

const userRepository = require('../repositories/user.repository');

// було:
// const formatter = require('../utils/formatter.mjs');

// стало:
const formatter = require('../utils/formatter');

const rolesMap = require('../data/roles.json');

const getPublicUsers = async () => {
  const users = await userRepository.findAll();

  return users.map(u => ({ 
    id: u.id, 
    name: formatter.formatName(u.name),
    roleName: rolesMap[u.id] || 'Unknown' 
  }));
};

// стало — видаляємо імпорт userController і міняємо функцію:
const getUserFormatted = async (id, reply) => {
  // було:
  // return userController.getUserById({ params: { id } }, reply);
  
  // стало:
  return userRepository.findById(id);
};

module.exports = {
  getPublicUsers,
  getUserFormatted
};
