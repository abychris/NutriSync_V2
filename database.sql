-- NutriSync Database Dump
-- Generated automatically by dump utility
CREATE DATABASE IF NOT EXISTS `nutri_sync_db`;
USE `nutri_sync_db`;

-- ------------------------------------------------------
-- Table structure for table `healthprofiles`
-- ------------------------------------------------------
DROP TABLE IF EXISTS `healthprofiles`;
CREATE TABLE `healthprofiles` (
  `user_id` int NOT NULL,
  `height_cm` float NOT NULL,
  `weight_kg` float NOT NULL,
  `age` int NOT NULL,
  `gender` varchar(20) NOT NULL,
  `activity_level` varchar(50) NOT NULL,
  `bmi` float NOT NULL,
  `bmr` int NOT NULL,
  `tdee` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `healthprofiles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table `healthprofiles`
INSERT INTO `healthprofiles` (`user_id`, `height_cm`, `weight_kg`, `age`, `gender`, `activity_level`, `bmi`, `bmr`, `tdee`, `created_at`) VALUES (3, 175.0, 72.5, 28, 'Male', 'moderately_active', 23.7, 1740, 2697, '2026-05-25 00:07:30');
INSERT INTO `healthprofiles` (`user_id`, `height_cm`, `weight_kg`, `age`, `gender`, `activity_level`, `bmi`, `bmr`, `tdee`, `created_at`) VALUES (4, 175.0, 65.5, 25, 'Male', 'sedentary', 21.4, 1663, 1996, '2026-05-25 00:09:57');
INSERT INTO `healthprofiles` (`user_id`, `height_cm`, `weight_kg`, `age`, `gender`, `activity_level`, `bmi`, `bmr`, `tdee`, `created_at`) VALUES (5, 175.0, 72.5, 28, 'Male', 'moderately_active', 23.7, 1740, 2697, '2026-05-25 00:16:06');
INSERT INTO `healthprofiles` (`user_id`, `height_cm`, `weight_kg`, `age`, `gender`, `activity_level`, `bmi`, `bmr`, `tdee`, `created_at`) VALUES (6, 182.0, 76.0, 30, 'Male', 'lightly_active', 22.9, 1809, 2488, '2026-05-25 00:18:43');

-- ------------------------------------------------------
-- Table structure for table `ingredients`
-- ------------------------------------------------------
DROP TABLE IF EXISTS `ingredients`;
CREATE TABLE `ingredients` (
  `ingredient_id` int NOT NULL AUTO_INCREMENT,
  `ingredient_name` varchar(100) NOT NULL,
  PRIMARY KEY (`ingredient_id`),
  UNIQUE KEY `ingredient_name` (`ingredient_name`)
) ENGINE=InnoDB AUTO_INCREMENT=101 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table `ingredients`
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (12, 'Avocado');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (29, 'Bell Peppers');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (48, 'Black Beans');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (39, 'Black Pepper');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (25, 'Bread');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (10, 'Broccoli');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (36, 'Butter');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (38, 'Cheddar Cheese');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (1, 'Chicken Breast');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (17, 'Chickpeas');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (28, 'Coriander');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (37, 'Cream');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (32, 'Cumin');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (7, 'Eggs');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (30, 'Garam Masala');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (4, 'Garlic');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (19, 'Ginger');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (40, 'Green Chilies');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (26, 'Honey');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (22, 'Lemon');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (18, 'Lentils');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (49, 'Lime');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (50, 'Maple Syrup');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (35, 'Milk');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (43, 'Minced Beef');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (27, 'Mixed Berries');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (33, 'Mushrooms');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (20, 'Noodles');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (8, 'Oats');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (11, 'Olive Oil');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (5, 'Onion');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (16, 'Paneer');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (45, 'Pasta Sauce');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (46, 'Pesto Sauce');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (34, 'Potatoes');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (6, 'Rice');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (9, 'Salmon');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (15, 'Salt');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (42, 'Soy Milk');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (14, 'Soy Sauce');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (44, 'Spaghetti');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (3, 'Spinach');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (13, 'Sugar');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (47, 'Taco Shells');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (21, 'Tofu');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (2, 'Tomato');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (24, 'Tuna');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (23, 'Turkey');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (31, 'Turmeric');
INSERT INTO `ingredients` (`ingredient_id`, `ingredient_name`) VALUES (41, 'Yogurt');

-- ------------------------------------------------------
-- Table structure for table `medicalconditions`
-- ------------------------------------------------------
DROP TABLE IF EXISTS `medicalconditions`;
CREATE TABLE `medicalconditions` (
  `condition_id` int NOT NULL AUTO_INCREMENT,
  `condition_name` varchar(100) NOT NULL,
  PRIMARY KEY (`condition_id`),
  UNIQUE KEY `condition_name` (`condition_name`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table `medicalconditions`
INSERT INTO `medicalconditions` (`condition_id`, `condition_name`) VALUES (1, 'Diabetes');
INSERT INTO `medicalconditions` (`condition_id`, `condition_name`) VALUES (2, 'Hypertension');
INSERT INTO `medicalconditions` (`condition_id`, `condition_name`) VALUES (3, 'PCOS');

-- ------------------------------------------------------
-- Table structure for table `recipeingredients`
-- ------------------------------------------------------
DROP TABLE IF EXISTS `recipeingredients`;
CREATE TABLE `recipeingredients` (
  `recipe_id` int NOT NULL,
  `ingredient_id` int NOT NULL,
  PRIMARY KEY (`recipe_id`,`ingredient_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table `recipeingredients`
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (1, 1);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (1, 2);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (1, 4);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (1, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (1, 19);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (1, 30);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (1, 31);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (1, 36);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (1, 37);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (1, 41);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (2, 1);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (2, 2);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (2, 4);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (2, 5);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (2, 6);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (2, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (2, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (2, 19);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (2, 28);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (2, 41);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (3, 2);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (3, 3);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (3, 4);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (3, 5);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (3, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (3, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (3, 16);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (3, 19);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (3, 30);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (3, 32);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (4, 2);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (4, 4);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (4, 5);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (4, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (4, 17);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (4, 19);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (4, 28);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (4, 31);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (4, 32);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (5, 2);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (5, 4);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (5, 5);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (5, 18);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (5, 28);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (5, 31);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (5, 32);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (5, 36);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (6, 5);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (6, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (6, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (6, 19);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (6, 31);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (6, 32);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (6, 34);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (6, 39);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (7, 2);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (7, 5);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (7, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (7, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (7, 16);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (7, 37);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (8, 2);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (8, 3);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (8, 5);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (8, 8);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (8, 10);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (8, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (8, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (8, 31);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (8, 32);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (9, 2);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (9, 5);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (9, 7);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (9, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (9, 28);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (9, 31);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (9, 36);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (9, 40);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (10, 6);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (10, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (10, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (10, 32);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (10, 36);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (11, 1);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (11, 4);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (11, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (11, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (11, 19);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (11, 22);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (11, 30);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (11, 41);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (12, 1);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (12, 4);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (12, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (12, 14);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (12, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (12, 20);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (12, 29);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (12, 39);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (13, 4);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (13, 5);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (13, 6);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (13, 10);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (13, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (13, 14);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (13, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (14, 1);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (14, 4);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (14, 5);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (14, 6);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (14, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (14, 14);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (14, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (15, 4);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (15, 5);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (15, 6);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (15, 7);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (15, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (15, 14);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (15, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (15, 36);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (16, 4);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (16, 10);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (16, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (16, 14);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (16, 19);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (17, 5);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (17, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (17, 14);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (17, 21);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (17, 22);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (17, 26);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (17, 50);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (18, 1);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (18, 4);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (18, 6);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (18, 10);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (18, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (18, 14);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (18, 19);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (19, 1);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (19, 10);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (19, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (19, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (19, 22);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (20, 2);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (20, 3);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (20, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (20, 24);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (20, 25);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (20, 41);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (21, 3);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (21, 7);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (21, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (21, 25);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (21, 36);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (22, 8);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (22, 26);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (22, 27);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (22, 35);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (22, 42);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (23, 2);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (23, 5);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (23, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (23, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (23, 34);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (24, 9);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (24, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (24, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (24, 22);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (25, 1);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (25, 4);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (25, 11);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (25, 15);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (25, 34);
INSERT INTO `recipeingredients` (`recipe_id`, `ingredient_id`) VALUES (25, 36);

-- ------------------------------------------------------
-- Table structure for table `recipes`
-- ------------------------------------------------------
DROP TABLE IF EXISTS `recipes`;
CREATE TABLE `recipes` (
  `recipe_id` int NOT NULL AUTO_INCREMENT,
  `recipe_name` varchar(255) NOT NULL,
  `calories` int NOT NULL,
  `protein_g` int NOT NULL,
  `carbs_g` int NOT NULL,
  `fats_g` int NOT NULL,
  `is_diabetic_safe` tinyint(1) DEFAULT '0',
  `is_low_sodium` tinyint(1) DEFAULT '0',
  `is_pcos_friendly` tinyint(1) DEFAULT '0',
  `prep_time_mins` int NOT NULL,
  `servings` int DEFAULT '2',
  `emoji` varchar(10) NOT NULL,
  `ingredients_text` text NOT NULL,
  `instructions` text NOT NULL,
  PRIMARY KEY (`recipe_id`),
  UNIQUE KEY `recipe_name` (`recipe_name`)
) ENGINE=InnoDB AUTO_INCREMENT=51 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table `recipes`
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (1, 'Classic Butter Chicken (Murgh Makhani)', 480, 32, 12, 34, 1, 0, 1, 35, 3, '🍛', '- 400g Chicken Breast, cubed
- 2 tbsp Butter
- 1 cup Tomato Puree
- 1/4 cup Fresh Cream
- 1 tbsp Ginger Garlic Paste
- 1 tsp Garam Masala
- 1 tsp Turmeric
- 1/2 cup Yogurt
- Salt to taste', '1. Marinate chicken cubes in yogurt, ginger garlic paste, turmeric, and salt for 20 minutes.
2. Melt butter in a pan over medium heat. Sauté marinated chicken until light brown.
3. Pour in tomato puree and Garam Masala. Simmer on low heat for 12-15 minutes until chicken is tender.
4. Stir in fresh cream and simmer for 3 more minutes. Garnish with coriander and serve hot!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (2, 'Home-Style Chicken Biryani', 550, 38, 65, 14, 0, 1, 1, 45, 4, '🍛', '- 500g Chicken Breast, cubed
- 2 cups Basmati Rice, washed
- 2 Onions, sliced
- 1 Tomato, chopped
- 1 tbsp Ginger Garlic Paste
- 1 tbsp Biryani Masala
- 1/2 cup Yogurt
- Mint & Coriander leaves
- 2 tbsp Olive Oil
- Salt to taste', '1. Marinate chicken with yogurt, ginger garlic paste, salt, and Biryani Masala for 30 minutes.
2. Cook Basmati rice until 70% done, then drain and set aside.
3. Heat oil in a deep pot. Fry sliced onions until golden brown, then set half aside for garnish.
4. Add marinated chicken and chopped tomato to the pot. Cook for 10 minutes until chicken is cooked through.
5. Layer the cooked rice on top of the chicken. Scatter mint, coriander, and reserved fried onions.
6. Cover with a tight lid and simmer on lowest heat (Dum) for 15 minutes. Mix gently before serving!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (3, 'Palak Paneer (Spinach & Cottage Cheese)', 320, 18, 10, 24, 1, 1, 1, 25, 2, '🥬', '- 200g Paneer (Cottage Cheese), cubed
- 3 cups Fresh Spinach, washed
- 1 Onion, finely chopped
- 1 Tomato, chopped
- 1 tsp Ginger, minced
- 2 cloves Garlic, minced
- 1 tsp Cumin seeds
- 1 tsp Garam Masala
- 1 tbsp Olive Oil
- Salt to taste', '1. Blanch spinach leaves in boiling water for 2 minutes, then transfer to ice water and blend into a smooth puree.
2. Heat olive oil in a pan. Add cumin seeds and let them sizzle. Add ginger, garlic, and onions, and sauté until golden.
3. Add chopped tomato and cook until soft.
4. Pour in the blended spinach puree and stir. Add Garam Masala and salt, then cook for 5 minutes.
5. Add paneer cubes and simmer on low for another 3-4 minutes. Serve hot with warm bread!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (4, 'Chana Masala (Spiced Chickpeas)', 280, 12, 42, 6, 1, 1, 1, 30, 3, '🍲', '- 2 cups Chickpeas, boiled
- 1 Onion, chopped
- 2 Tomatoes, pureed
- 1 tsp Ginger Garlic Paste
- 1 tsp Chana Masala powder
- 1/2 tsp Turmeric
- 1 tsp Cumin
- 1 tbsp Olive Oil
- Coriander for garnish', '1. Heat oil in a saucepan. Sauté cumin seeds, ginger garlic paste, and chopped onions until soft and translucent.
2. Stir in tomato puree, turmeric, and Chana Masala powder. Cook until oil separates.
3. Add boiled chickpeas along with 1 cup of water. Mash a few chickpeas to thicken the gravy.
4. Cover and simmer on low heat for 15 minutes.
5. Garnish with chopped fresh coriander leaves and serve!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (5, 'Dal Tadka (Tempered Yellow Lentils)', 210, 11, 32, 4, 1, 1, 1, 20, 2, '🥣', '- 1 cup Yellow Lentils (Toor Dal), washed
- 1 Onion, finely chopped
- 1 Tomato, chopped
- 2 cloves Garlic, minced
- 1 tsp Cumin seeds
- 1/2 tsp Turmeric
- 1 tbsp Butter or Ghee
- Fresh Coriander', '1. Pressure cook yellow lentils with turmeric, salt, and 3 cups of water until soft and creamy.
2. In a separate pan, melt butter/ghee. Add cumin seeds and let them splutter. Add minced garlic and sauté until brown.
3. Add chopped onions and sauté until translucent. Stir in tomatoes and cook until soft.
4. Pour the cooked lentils into the pan. Stir well and simmer for 5 minutes.
5. Garnish with chopped fresh coriander and serve hot with steamed rice!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (6, 'Aloo Gobbi (Potato & Cauliflower Sauté)', 190, 4, 28, 7, 1, 1, 1, 25, 3, '🥔', '- 1 head Cauliflower (Gobbi), cut into florets
- 2 Potatoes (Aloo), peeled and cubed
- 1 Onion, sliced
- 1 tsp Ginger, grated
- 1/2 tsp Turmeric
- 1 tsp Cumin seeds
- 1 tbsp Olive Oil
- Salt and Black Pepper to taste', '1. Heat olive oil in a pan. Add cumin seeds and allow them to crackle.
2. Add sliced onions and grated ginger. Sauté until lightly golden.
3. Add potato cubes, cauliflower florets, turmeric, salt, and black pepper. Stir well to coat the veggies.
4. Cover with a lid and cook on low-medium heat for 15-20 minutes, stirring occasionally, until potatoes are tender.
5. Uncover and cook for 3 minutes to let them crisp slightly. Serve hot!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (7, 'Paneer Tikka Masala', 410, 20, 14, 30, 1, 0, 1, 30, 2, '🍢', '- 200g Paneer, cubed
- 1 Bell Pepper, cubed
- 1 Onion, cubed
- 1 cup Tomato Puree
- 1/2 cup Cream
- 1 tbsp Tandoori Masala
- 1 tbsp Olive Oil
- Salt to taste', '1. Toss paneer, bell pepper, and onion cubes in olive oil and Tandoori Masala.
2. Air-fry or pan-sear the paneer and veggies until charred slightly (about 6-8 mins) and set aside.
3. Heat a pan, add tomato puree, a pinch of salt, and simmer for 5 minutes.
4. Stir in cream and let the sauce thicken slightly.
5. Gently add the charred paneer, onion, and bell pepper. Simmer for 3 minutes and serve hot!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (8, 'Masala Oats Khichdi (Healthy)', 260, 9, 38, 6, 1, 1, 1, 15, 2, '🌾', '- 1 cup Oats
- 1/2 cup Mixed vegetables (Broccoli, Tomato, Spinach)
- 1/2 Onion, chopped
- 1/2 tsp Turmeric
- 1/2 tsp Cumin
- 1 tsp Olive Oil
- 2 cups Water
- Salt to taste', '1. Heat olive oil in a pan. Sauté cumin seeds and chopped onions until soft.
2. Add chopped tomatoes, broccoli, and spinach. Sauté for 3 minutes.
3. Add oats, turmeric, salt, and water. Stir well.
4. Bring to a boil, then reduce heat and simmer covered for 5-7 minutes until oats are soft and thick. Serve hot!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (9, 'Egg Bhurji (Indian Scrambled Eggs)', 240, 16, 4, 18, 1, 1, 1, 15, 2, '🍳', '- 3 Eggs, beaten
- 1 Onion, finely chopped
- 1 Tomato, finely chopped
- 2 Green Chilies, sliced
- 1/2 tsp Turmeric
- 1 tsp Butter
- Fresh Coriander
- Salt and Pepper to taste', '1. Melt butter in a pan over medium heat. Sauté green chilies and chopped onions until golden.
2. Add chopped tomatoes, turmeric, salt, and pepper. Cook until tomatoes are mushy.
3. Pour in the beaten eggs and stir constantly to scramble them.
4. Cook for 3-4 minutes until eggs are done but still moist.
5. Garnish with chopped fresh coriander and serve warm with bread!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (10, 'Jeera Rice (Cumin Rice)', 220, 4, 45, 3, 0, 1, 1, 20, 3, '🍚', '- 1.5 cups Basmati Rice, washed
- 1.5 tbsp Cumin seeds (Jeera)
- 1 tbsp Butter or Olive Oil
- 3 cups Water
- Salt to taste', '1. Melt butter/oil in a pot. Add cumin seeds and let them sizzle until fragrant.
2. Add Basmati rice and toast gently in the oil for 1 minute.
3. Add 3 cups of water and salt. Bring to a rolling boil.
4. Cover tightly, turn heat to lowest, and cook for 12 minutes.
5. Turn off heat and let sit covered for 5 minutes. Fluff with a fork and serve!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (11, 'Tandoori Grilled Chicken Skewers', 340, 36, 6, 12, 1, 1, 1, 30, 2, '🍗', '- 350g Chicken Breast, cubed
- 1 tbsp Yogurt
- 1 tbsp Ginger Garlic Paste
- 1 tbsp Garam Masala
- 1/2 Lemon, juiced
- 1 tsp Olive Oil
- Salt to taste', '1. In a bowl, mix yogurt, ginger garlic paste, Garam Masala, lemon juice, olive oil, and salt.
2. Toss chicken breast cubes in the marinade. Let sit for 15 minutes.
3. Thread chicken onto skewers.
4. Grill or pan-sear the skewers for 6 minutes on each side until fully cooked and slightly charred. Serve hot!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (12, 'Chicken Hakka Noodles', 420, 24, 52, 10, 0, 0, 1, 25, 2, '🍜', '- 150g Noodles (wheat or egg)
- 150g Chicken Breast, sliced thin
- 1 cup Shredded Cabbage & Bell Peppers
- 2 cloves Garlic, minced
- 1 tbsp Soy Sauce
- 1 tbsp Olive Oil
- Black Pepper and Salt to taste', '1. Boil noodles according to packet instructions, drain, toss in a few drops of oil, and set aside.
2. Heat olive oil in a wok. Sauté minced garlic and sliced chicken until chicken is cooked through.
3. Add shredded cabbage and bell peppers. Stir-fry on high heat for 2 minutes to keep them crunchy.
4. Add the boiled noodles, soy sauce, salt, and black pepper.
5. Toss vigorously on high heat for 2 minutes. Serve immediately!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (13, 'Veg Fried Rice (Quick Home-Style)', 310, 6, 58, 5, 0, 1, 1, 20, 2, '🍚', '- 2 cups Cooked Rice (cold)
- 1 cup Mixed chopped veggies (Broccoli, Onion, Garlic)
- 1 tbsp Soy Sauce
- 1 tbsp Olive Oil
- Salt and Pepper to taste', '1. Heat olive oil in a pan over high heat. Add minced garlic and chopped onions, sauté for 1 minute.
2. Add chopped broccoli and sauté for 3 minutes until tender-crisp.
3. Add cold cooked rice, break up any clumps, and toss.
4. Drizzle soy sauce, salt, and pepper. Toss well and stir-fry on high heat for 3 minutes. Serve hot!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (14, 'Chicken Fried Rice', 450, 28, 60, 9, 0, 0, 1, 20, 2, '🍚', '- 2 cups Cooked Rice (cold)
- 150g Chicken Breast, diced
- 1 Egg, beaten
- 1/2 cup Chopped Onions & Garlic
- 1.5 tbsp Soy Sauce
- 1 tbsp Olive Oil
- Salt and Pepper to taste', '1. Heat oil in a pan. Cook diced chicken until cooked through and set aside.
2. Pour beaten egg into the pan, scramble quickly, and set aside with the chicken.
3. Add remaining oil, sauté garlic and onions for 1 minute.
4. Add cold cooked rice, chicken, scrambled egg, and soy sauce. Stir-fry on high heat for 3 minutes. Season with salt and pepper!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (15, 'Egg Fried Rice', 380, 14, 56, 11, 0, 1, 1, 15, 2, '🍚', '- 2 cups Cooked Rice (cold)
- 2 Eggs, beaten
- 1/2 Onion, chopped
- 2 cloves Garlic, minced
- 1 tbsp Soy Sauce
- 1 tbsp Butter or Olive Oil
- Salt and Pepper to taste', '1. Melt butter/oil in a pan. Cook beaten eggs, scramble gently until soft, and remove from pan.
2. Sauté minced garlic and onions for 1 minute until fragrant.
3. Add cold cooked rice and scrambled eggs back into the pan.
4. Drizzle soy sauce, season with salt and pepper, and stir-fry on high heat for 3 minutes. Serve hot!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (16, 'Garlic Broccoli Stir-Fry', 140, 4, 12, 8, 1, 1, 1, 15, 2, '🥦', '- 2 cups Broccoli florets
- 3 cloves Garlic, sliced
- 1 tsp Ginger, minced
- 1 tbsp Olive Oil
- 1 tbsp Soy Sauce
- 2 tbsp Water', '1. Heat olive oil in a skillet over medium heat. Sauté sliced garlic and minced ginger until fragrant.
2. Add broccoli florets and stir-fry for 1 minute.
3. Add soy sauce and 2 tbsp water. Cover and steam for 3 minutes until broccoli is tender-crisp.
4. Uncover and toss on high heat for 1 minute to evaporate excess water. Serve warm!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (17, 'Sweet & Sour Tofu Sauté', 270, 14, 24, 12, 1, 1, 1, 20, 2, '🟨', '- 200g Firm Tofu, pressed and cubed
- 1 Bell Pepper, cubed
- 1/2 Onion, cubed
- 1 tbsp Soy Sauce
- 1 tbsp Lemon juice
- 1 tsp Honey or Maple Syrup
- 1 tbsp Olive Oil', '1. Heat olive oil in a non-stick pan. Sear tofu cubes until golden on all sides (about 6 mins) and remove.
2. Sauté onions and bell peppers for 3 minutes until soft.
3. In a cup, mix soy sauce, lemon juice, and honey to create the sweet and sour glaze.
4. Return tofu to the pan, pour the sauce, and toss on high heat until the glaze coats the tofu and thickens. Serve!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (18, 'Ginger Garlic Soy Chicken Bowl', 490, 34, 48, 10, 1, 0, 1, 25, 2, '🍗', '- 300g Chicken Breast, sliced
- 1 cup Broccoli florets
- 1 tbsp Ginger, minced
- 2 cloves Garlic, minced
- 1.5 tbsp Soy Sauce
- 1 cup Cooked Rice
- 1 tsp Olive Oil', '1. Heat olive oil in a pan. Sauté ginger and garlic until golden and fragrant.
2. Add sliced chicken breast and cook for 6 minutes until browned.
3. Stir in broccoli florets and soy sauce. Simmer covered for 4 minutes until broccoli is soft.
4. Serve hot over a bed of cooked rice!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (19, 'Classic Roast Chicken & Vegetables', 430, 38, 22, 16, 1, 1, 1, 50, 2, '🍗', '- 350g Chicken Breast
- 1 Potato, cubed
- 1 cup Broccoli florets
- 1 tbsp Olive Oil
- 1/2 Lemon
- Salt and Pepper to taste', '1. Preheat oven to 200C (or prepare a deep skillet).
2. Rub chicken breast with olive oil, lemon juice, salt, and pepper.
3. Roast the chicken breast and potato cubes for 35 minutes.
4. Add broccoli florets during the last 10 minutes of roasting.
5. Slice the juicy chicken and serve alongside the roasted veggies!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (20, 'Tuna Salad Sandwich (Home-Style)', 350, 26, 28, 12, 0, 1, 1, 10, 1, '🥪', '- 1 can Tuna in water, drained
- 2 slices Bread (whole wheat)
- 1 tbsp Yogurt (as healthy mayo substitute)
- 1/2 Tomato, sliced
- Spinach leaves
- Salt and Pepper to taste', '1. In a bowl, mix drained tuna, yogurt, salt, and black pepper.
2. Toast two slices of whole wheat bread.
3. Spread the tuna salad mixture onto one slice of bread.
4. Layer with fresh tomato slices and spinach leaves. Top with the second slice and serve!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (21, 'High-Protein Scrambled Eggs on Toast', 290, 18, 22, 12, 1, 1, 1, 10, 1, '🍞', '- 2 Eggs + 1 Egg White
- 1 slice Bread (whole wheat)
- 1 tsp Butter
- Spinach leaves
- Salt and Pepper to taste', '1. Beat eggs and egg white with salt and pepper.
2. Melt butter in a non-stick pan over medium-low heat.
3. Pour in eggs and stir continuously to cook scrambled eggs until creamy and set.
4. Toast bread, layer spinach leaves on toast, and top with scrambled eggs. Enjoy immediately!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (22, 'Creamy Oatmeal Honey Berry Bowl', 310, 10, 52, 6, 0, 1, 1, 10, 1, '🍓', '- 1 cup Oats
- 1.5 cups Milk or Soy Milk
- 1 tbsp Honey
- 1/2 cup Mixed Berries (blueberries, raspberries)
- Pinch of Cinnamon', '1. Cook oats in milk over medium heat for 5-6 minutes until thick and creamy.
2. Pour oatmeal into a serving bowl.
3. Top with fresh mixed berries and cinnamon.
4. Drizzle with sweet honey and serve warm!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (23, 'Easy Home-Style Shepherd''s Pie', 480, 32, 42, 18, 0, 1, 1, 45, 4, '🥧', '- 400g Minced Chicken or Beef
- 2 cups Potatoes, mashed
- 1/2 Onion, chopped
- 1/2 cup Tomato Puree
- 1 tbsp Olive Oil
- Salt and Pepper to taste', '1. Sauté chopped onions in olive oil until soft. Add minced meat and cook until fully browned.
2. Add tomato puree, salt, and pepper. Simmer for 10 minutes.
3. Spread the cooked meat mixture into the bottom of a baking dish.
4. Cover with a thick, smooth layer of garlic mashed potatoes.
5. Bake at 200C for 20 minutes until potato top is golden and bubbling. Serve hot!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (24, 'Pan-Seared Lemon Herb Salmon', 380, 34, 4, 22, 1, 1, 1, 20, 2, '🐟', '- 2 Salmon fillets
- 1/2 Lemon, sliced
- 1 tsp Dried herbs (rosemary/thyme)
- 1 tbsp Olive Oil
- Salt and Pepper to taste', '1. Season salmon fillets with dried herbs, salt, and black pepper.
2. Heat olive oil in a pan over medium-high heat. Sear salmon skin-side down for 4 minutes.
3. Flip and cook for another 3 minutes.
4. Squeeze fresh lemon juice over the top, cover with lemon slices, and let rest for 1 minute before serving!');
INSERT INTO `recipes` (`recipe_id`, `recipe_name`, `calories`, `protein_g`, `carbs_g`, `fats_g`, `is_diabetic_safe`, `is_low_sodium`, `is_pcos_friendly`, `prep_time_mins`, `servings`, `emoji`, `ingredients_text`, `instructions`) VALUES (25, 'Garlic Mashed Potatoes & Grilled Chicken', 460, 35, 34, 12, 1, 1, 1, 35, 2, '🍽️', '- 2 Chicken Breasts
- 2 Potatoes, peeled and cubed
- 1 tbsp Butter
- 2 cloves Garlic, minced
- 1 tbsp Olive Oil
- Salt and Pepper to taste', '1. Boil potato cubes in salted water for 15 minutes until fork-tender, then drain and mash with butter and garlic.
2. Season chicken breasts with olive oil, salt, and pepper.
3. Grill or pan-sear chicken for 6 minutes on each side until fully cooked.
4. Slice grilled chicken and serve over the warm garlic mashed potatoes!');

-- ------------------------------------------------------
-- Table structure for table `usermedicalconditions`
-- ------------------------------------------------------
DROP TABLE IF EXISTS `usermedicalconditions`;
CREATE TABLE `usermedicalconditions` (
  `user_id` int NOT NULL,
  `condition_id` int NOT NULL,
  PRIMARY KEY (`user_id`,`condition_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table `usermedicalconditions`
INSERT INTO `usermedicalconditions` (`user_id`, `condition_id`) VALUES (1, 1);
INSERT INTO `usermedicalconditions` (`user_id`, `condition_id`) VALUES (2, 1);
INSERT INTO `usermedicalconditions` (`user_id`, `condition_id`) VALUES (2, 2);
INSERT INTO `usermedicalconditions` (`user_id`, `condition_id`) VALUES (3, 1);
INSERT INTO `usermedicalconditions` (`user_id`, `condition_id`) VALUES (3, 2);
INSERT INTO `usermedicalconditions` (`user_id`, `condition_id`) VALUES (4, 1);
INSERT INTO `usermedicalconditions` (`user_id`, `condition_id`) VALUES (4, 2);
INSERT INTO `usermedicalconditions` (`user_id`, `condition_id`) VALUES (5, 1);
INSERT INTO `usermedicalconditions` (`user_id`, `condition_id`) VALUES (5, 2);
INSERT INTO `usermedicalconditions` (`user_id`, `condition_id`) VALUES (6, 2);

-- ------------------------------------------------------
-- Table structure for table `users`
-- ------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table `users`
INSERT INTO `users` (`user_id`, `username`, `email`, `password_hash`, `created_at`) VALUES (1, 'ChefJohn', 'chefjone@gmail.com', 'scrypt:32768:8:1$fOxFrPD2AzIyVdzB$7f414a17d0124acbbae9b897c6722a84ac4dca35c9c13fb7e9b7cd568126ab47a68dc479829f4596fa34bdb3ee811b773b035725be9bc40b79677a9f124b159b', '2026-05-24 22:53:24');
INSERT INTO `users` (`user_id`, `username`, `email`, `password_hash`, `created_at`) VALUES (2, 'testuser', 'test@example.com', 'scrypt:32768:8:1$1zPJvsnDIMI9lsO4$3997b240efd2feb4c14d60d04400ce750b4f6c8ee4fd49a3c85b99119b2fa38bfac38e21adf5da68db4fceb6246e2200514304d028ac45b64a7262c9225dd1af', '2026-05-24 22:59:46');
INSERT INTO `users` (`user_id`, `username`, `email`, `password_hash`, `created_at`) VALUES (3, 'test_onboard_9833', 'onboard_9833@nutrisync.com', 'scrypt:32768:8:1$7iObi9Qh0K06aN4d$7fbb0dd65df60b12d2a6d1991dbca46fa5d495cfc888abb791b2f0fbef940aeaa09489dab752b3e1e9563e03ed09468a7a3633550b79c4582c55dd71aa30bf11', '2026-05-25 00:07:30');
INSERT INTO `users` (`user_id`, `username`, `email`, `password_hash`, `created_at`) VALUES (4, 'Aiden', 'aiden@gmail.com', 'scrypt:32768:8:1$K43RmtIVFFDj7KeJ$13a5a299bb5b205d21a50df5b1a92af5b2f03d0d9938c11a7d4587a4d2beba4529f9eb80a88e741317dd22fca11762c2a9507b5ce2fcfdcc8816859b1f5e9d0e', '2026-05-25 00:09:15');
INSERT INTO `users` (`user_id`, `username`, `email`, `password_hash`, `created_at`) VALUES (5, 'test_onboard_5517', 'onboard_5517@nutrisync.com', 'scrypt:32768:8:1$3nefo3ewbNcnbc7n$b64fb0ec6ceb2fa1e622800cc3c138ea1584898662753f0aea80a823b1aa6734eb6a0d3ed189ab5cfc784ecd175d36a304285e57ed525af9ce6f44b9ad61400f', '2026-05-25 00:16:06');
INSERT INTO `users` (`user_id`, `username`, `email`, `password_hash`, `created_at`) VALUES (6, 'Jason', 'jason@gmail.com', 'scrypt:32768:8:1$BlSEGDmBPdTnrRZI$7ec0d98dc2cd540cfab0b49e5531d2b6a8d1200f57a9f2e3a11c6ba55c6d105d53bbc15fa4126e11a0c6f87fb20bfacdb6ef546155e6d0d62770d041c67a8ab8', '2026-05-25 00:18:09');

