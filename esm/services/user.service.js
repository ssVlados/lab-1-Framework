import * as userRepository from '../repositories/user.repository.js';

// було:
// import userController from '../controllers/user.controller.js';
// import formatter from '../utils/formatter';

// стало:
import * as formatter from '../utils/formatter.js';
import rolesMap from '../data/roles.json' assert { type: 'json' };

export const initPermissions = () => {
  console.log("Initializing permissions");
};

export const getPublicUsers = async () => {
  const users = await userRepository.findAll();

  return users.map(u => ({
    id: u.id,
    name: formatter.formatName(u.name),
    roleName: rolesMap[u.id] || 'Unknown'
  }));
};

export const getUserFormatted = async (id) => {
  // було:
  // return userController.getUserById({ params: { id } }, reply);

  // стало:
  return userRepository.findById(id);
};