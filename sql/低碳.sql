/*
 Navicat Premium Dump SQL

 Source Server         : ry-vue
 Source Server Type    : MySQL
 Source Server Version : 80042 (8.0.42)
 Source Host           : localhost:3306
 Source Schema         : 低碳

 Target Server Type    : MySQL
 Target Server Version : 80042 (8.0.42)
 File Encoding         : 65001

 Date: 04/02/2026 16:04:29
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for article
-- ----------------------------
DROP TABLE IF EXISTS `article`;
CREATE TABLE `article`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '标题',
  `cover_img` varchar(512) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '封面图',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT '富文本内容',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '资讯文章表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of article
-- ----------------------------

-- ----------------------------
-- Table structure for carbon_task
-- ----------------------------
DROP TABLE IF EXISTS `carbon_task`;
CREATE TABLE `carbon_task`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `task_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '任务名称(如:步行上课)',
  `points_reward` int NOT NULL DEFAULT 1 COMMENT '单次奖励积分',
  `icon_path` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '图标路径(本地或网络图片)',
  `daily_limit` int NULL DEFAULT 1 COMMENT '每日上限次数(0为不限)',
  `status` tinyint(1) NULL DEFAULT 1 COMMENT '状态:1启用,0停用',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '低碳任务配置表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of carbon_task
-- ----------------------------
INSERT INTO `carbon_task` VALUES (1, '步行上课', 8, '/images/icon-walk.png', 2, 1);
INSERT INTO `carbon_task` VALUES (2, '光盘行动', 5, '/images/icon-food.png', 3, 1);
INSERT INTO `carbon_task` VALUES (3, '垃圾分类', 2, '/images/icon-trash.png', 5, 1);
INSERT INTO `carbon_task` VALUES (4, '旧书循环', 10, '/images/icon-book.png', 1, 1);
INSERT INTO `carbon_task` VALUES (5, '无纸化办公', 5, '/images/icon-paper.png', 10, 1);

-- ----------------------------
-- Table structure for goods
-- ----------------------------
DROP TABLE IF EXISTS `goods`;
CREATE TABLE `goods`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `goods_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '商品名称',
  `goods_img` varchar(512) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '商品图片',
  `price_points` int NOT NULL COMMENT '所需积分',
  `stock` int NULL DEFAULT 999 COMMENT '库存',
  `status` tinyint(1) NULL DEFAULT 1 COMMENT '状态:1上架,0下架',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '积分商城商品表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of goods
-- ----------------------------
INSERT INTO `goods` VALUES (1, '环保帆布袋', '/images/goods1.png', 200, 999, 1);
INSERT INTO `goods` VALUES (2, '不锈钢吸管', '/images/goods2.png', 150, 999, 1);
INSERT INTO `goods` VALUES (3, '再生纸笔记本', '/images/goods3.png', 300, 999, 1);
INSERT INTO `goods` VALUES (4, '校园咖啡兑换券', '/images/goods4.png', 500, 999, 1);

-- ----------------------------
-- Table structure for sys_user
-- ----------------------------
DROP TABLE IF EXISTS `sys_user`;
CREATE TABLE `sys_user`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `openid` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '微信OpenID(唯一标识)',
  `nickname` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '用户昵称',
  `avatar_url` varchar(512) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '头像地址',
  `points` int NULL DEFAULT 0 COMMENT '当前积分余额',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_openid`(`openid` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 52 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '用户表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of sys_user
-- ----------------------------
INSERT INTO `sys_user` VALUES (1, 'test_openid_123456', '低碳达人', '/images/avatar.png', 0, '2026-01-29 22:40:37', '2026-01-30 21:47:46');
INSERT INTO `sys_user` VALUES (2, 'test_user_888', 'Jasmine', 'http://tmp/01IWWjZpnSA08b9ea7b57ddbef44b6678c57e32c6cc7.jpeg', 18, '2026-01-30 11:26:33', '2026-01-30 22:21:19');

-- ----------------------------
-- Table structure for user_order
-- ----------------------------
DROP TABLE IF EXISTS `user_order`;
CREATE TABLE `user_order`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `goods_id` bigint NOT NULL,
  `goods_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `spend_points` int NOT NULL COMMENT '花费积分',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '兑换记录表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_order
-- ----------------------------

-- ----------------------------
-- Table structure for user_task_log
-- ----------------------------
DROP TABLE IF EXISTS `user_task_log`;
CREATE TABLE `user_task_log`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL COMMENT '关联sys_user的id',
  `task_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '行为名称，如：步行上班',
  `points_earned` int NOT NULL COMMENT '获得积分',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发生时间',
  `date_str` date NOT NULL COMMENT '日期字符串，用于快速查询当天',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_task_log
-- ----------------------------
INSERT INTO `user_task_log` VALUES (1, 2, '绿色出行', 5, '2026-01-30 17:52:24', '2026-01-30');
INSERT INTO `user_task_log` VALUES (2, 2, '低碳挑战', 10, '2026-01-30 16:52:24', '2026-01-30');
INSERT INTO `user_task_log` VALUES (3, 2, '低碳答题', 3, '2026-01-30 21:36:30', '2026-01-30');

SET FOREIGN_KEY_CHECKS = 1;
