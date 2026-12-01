const { Router } = require('express');
const userController = require('../controllers/user.controller');
const { roleRules } = require('../validators/auth.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');

const router = Router();

router.use(requireUser('ADMIN'));

router.get('/', userController.list);
router.patch('/:id/role', roleRules, validate, userController.updateRole);

module.exports = router;