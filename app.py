from flask import Flask, request, jsonify, render_template
import mysql.connector
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash

# Set templates and static folder parameters
app = Flask(__name__, template_folder='templates', static_folder='static', static_url_path='/static')
CORS(app) 

# ==========================================
# DATABASE CONFIGURATION
# ==========================================
db_config = {
    'host': 'localhost',
    'user': 'root',       
    'password': '',       
    'database': 'nutri_sync_db' # Strictly new database
}

def get_db_connection():
    return mysql.connector.connect(**db_config)

def init_db():
    try:
        # Connect to MySQL host without database to create it if missing
        conn = mysql.connector.connect(
            host=db_config['host'],
            user=db_config['user'],
            password=db_config['password']
        )
        cursor = conn.cursor()
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS {db_config['database']}")
        cursor.close()
        conn.close()
        
        # Connect with database and construct/seed schemas
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # 1. Users Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS Users (
                user_id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # 2. Medical Conditions Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS MedicalConditions (
                condition_id INT AUTO_INCREMENT PRIMARY KEY,
                condition_name VARCHAR(100) UNIQUE NOT NULL
            )
        """)
        
        # 3. User Medical Conditions Link Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS UserMedicalConditions (
                user_id INT,
                condition_id INT,
                PRIMARY KEY (user_id, condition_id)
            )
        """)
        
        # Drop old recipe tables to recreate with new schema and seed
        cursor.execute("DROP TABLE IF EXISTS RecipeIngredients")
        cursor.execute("DROP TABLE IF EXISTS Recipes")
        cursor.execute("DROP TABLE IF EXISTS Ingredients")
        
        # 4. Recipes Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS Recipes (
                recipe_id INT AUTO_INCREMENT PRIMARY KEY,
                recipe_name VARCHAR(255) UNIQUE NOT NULL,
                calories INT NOT NULL,
                protein_g INT NOT NULL,
                carbs_g INT NOT NULL,
                fats_g INT NOT NULL,
                is_diabetic_safe BOOLEAN DEFAULT FALSE,
                is_low_sodium BOOLEAN DEFAULT FALSE,
                is_pcos_friendly BOOLEAN DEFAULT FALSE,
                prep_time_mins INT NOT NULL,
                servings INT DEFAULT 2,
                emoji VARCHAR(10) NOT NULL,
                ingredients_text TEXT NOT NULL,
                instructions TEXT NOT NULL
            )
        """)
        
        # 5. Ingredients Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS Ingredients (
                ingredient_id INT AUTO_INCREMENT PRIMARY KEY,
                ingredient_name VARCHAR(100) UNIQUE NOT NULL
            )
        """)
        
        # 6. Recipe Ingredients Link Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS RecipeIngredients (
                recipe_id INT,
                ingredient_id INT,
                PRIMARY KEY (recipe_id, ingredient_id)
            )
        """)

        # 7. HealthProfiles Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS HealthProfiles (
                user_id INT PRIMARY KEY,
                height_cm FLOAT NOT NULL,
                weight_kg FLOAT NOT NULL,
                age INT NOT NULL,
                gender VARCHAR(20) NOT NULL,
                activity_level VARCHAR(50) NOT NULL,
                bmi FLOAT NOT NULL,
                bmr INT NOT NULL,
                tdee INT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
            )
        """)
        
        # Seed MedicalConditions
        cursor.execute("SELECT COUNT(*) FROM MedicalConditions")
        if cursor.fetchone()[0] == 0:
            cursor.executemany(
                "INSERT INTO MedicalConditions (condition_name) VALUES (%s)",
                [('Diabetes',), ('Hypertension',), ('PCOS',)]
            )
            
        # Seed Ingredients (expanded list)
        ingredients_list = [
            ('Chicken Breast',), ('Tomato',), ('Spinach',), ('Garlic',), ('Onion',),
            ('Rice',), ('Eggs',), ('Oats',), ('Salmon',), ('Broccoli',),
            ('Olive Oil',), ('Avocado',), ('Sugar',), ('Soy Sauce',), ('Salt',),
            ('Paneer',), ('Chickpeas',), ('Lentils',), ('Ginger',), ('Noodles',),
            ('Tofu',), ('Lemon',), ('Turkey',), ('Tuna',), ('Bread',),
            ('Honey',), ('Mixed Berries',), ('Coriander',), ('Bell Peppers',),
            ('Garam Masala',), ('Turmeric',), ('Cumin',), ('Mushrooms',),
            ('Potatoes',), ('Milk',), ('Butter',), ('Cream',), ('Cheddar Cheese',),
            ('Black Pepper',), ('Green Chilies',), ('Yogurt',), ('Soy Milk',),
            ('Minced Beef',), ('Spaghetti',), ('Pasta Sauce',), ('Pesto Sauce',),
            ('Taco Shells',), ('Black Beans',), ('Lime',), ('Maple Syrup',)
        ]
        cursor.executemany("INSERT IGNORE INTO Ingredients (ingredient_name) VALUES (%s)", ingredients_list)
            
        # Seed 25 Recipes (simple Indian, Chinese, Western comfort)
        recipes_data = [
            (
                'Classic Butter Chicken (Murgh Makhani)', 480, 32, 12, 34, True, False, True, 35, 3, '🍛',
                "- 400g Chicken Breast, cubed\n- 2 tbsp Butter\n- 1 cup Tomato Puree\n- 1/4 cup Fresh Cream\n- 1 tbsp Ginger Garlic Paste\n- 1 tsp Garam Masala\n- 1 tsp Turmeric\n- 1/2 cup Yogurt\n- Salt to taste",
                "1. Marinate chicken cubes in yogurt, ginger garlic paste, turmeric, and salt for 20 minutes.\n2. Melt butter in a pan over medium heat. Sauté marinated chicken until light brown.\n3. Pour in tomato puree and Garam Masala. Simmer on low heat for 12-15 minutes until chicken is tender.\n4. Stir in fresh cream and simmer for 3 more minutes. Garnish with coriander and serve hot!"
            ),
            (
                'Home-Style Chicken Biryani', 550, 38, 65, 14, False, True, True, 45, 4, '🍛',
                "- 500g Chicken Breast, cubed\n- 2 cups Basmati Rice, washed\n- 2 Onions, sliced\n- 1 Tomato, chopped\n- 1 tbsp Ginger Garlic Paste\n- 1 tbsp Biryani Masala\n- 1/2 cup Yogurt\n- Mint & Coriander leaves\n- 2 tbsp Olive Oil\n- Salt to taste",
                "1. Marinate chicken with yogurt, ginger garlic paste, salt, and Biryani Masala for 30 minutes.\n2. Cook Basmati rice until 70% done, then drain and set aside.\n3. Heat oil in a deep pot. Fry sliced onions until golden brown, then set half aside for garnish.\n4. Add marinated chicken and chopped tomato to the pot. Cook for 10 minutes until chicken is cooked through.\n5. Layer the cooked rice on top of the chicken. Scatter mint, coriander, and reserved fried onions.\n6. Cover with a tight lid and simmer on lowest heat (Dum) for 15 minutes. Mix gently before serving!"
            ),
            (
                'Palak Paneer (Spinach & Cottage Cheese)', 320, 18, 10, 24, True, True, True, 25, 2, '🥬',
                "- 200g Paneer (Cottage Cheese), cubed\n- 3 cups Fresh Spinach, washed\n- 1 Onion, finely chopped\n- 1 Tomato, chopped\n- 1 tsp Ginger, minced\n- 2 cloves Garlic, minced\n- 1 tsp Cumin seeds\n- 1 tsp Garam Masala\n- 1 tbsp Olive Oil\n- Salt to taste",
                "1. Blanch spinach leaves in boiling water for 2 minutes, then transfer to ice water and blend into a smooth puree.\n2. Heat olive oil in a pan. Add cumin seeds and let them sizzle. Add ginger, garlic, and onions, and sauté until golden.\n3. Add chopped tomato and cook until soft.\n4. Pour in the blended spinach puree and stir. Add Garam Masala and salt, then cook for 5 minutes.\n5. Add paneer cubes and simmer on low for another 3-4 minutes. Serve hot with warm bread!"
            ),
            (
                'Chana Masala (Spiced Chickpeas)', 280, 12, 42, 6, True, True, True, 30, 3, '🍲',
                "- 2 cups Chickpeas, boiled\n- 1 Onion, chopped\n- 2 Tomatoes, pureed\n- 1 tsp Ginger Garlic Paste\n- 1 tsp Chana Masala powder\n- 1/2 tsp Turmeric\n- 1 tsp Cumin\n- 1 tbsp Olive Oil\n- Coriander for garnish",
                "1. Heat oil in a saucepan. Sauté cumin seeds, ginger garlic paste, and chopped onions until soft and translucent.\n2. Stir in tomato puree, turmeric, and Chana Masala powder. Cook until oil separates.\n3. Add boiled chickpeas along with 1 cup of water. Mash a few chickpeas to thicken the gravy.\n4. Cover and simmer on low heat for 15 minutes.\n5. Garnish with chopped fresh coriander leaves and serve!"
            ),
            (
                'Dal Tadka (Tempered Yellow Lentils)', 210, 11, 32, 4, True, True, True, 20, 2, '🥣',
                "- 1 cup Yellow Lentils (Toor Dal), washed\n- 1 Onion, finely chopped\n- 1 Tomato, chopped\n- 2 cloves Garlic, minced\n- 1 tsp Cumin seeds\n- 1/2 tsp Turmeric\n- 1 tbsp Butter or Ghee\n- Fresh Coriander",
                "1. Pressure cook yellow lentils with turmeric, salt, and 3 cups of water until soft and creamy.\n2. In a separate pan, melt butter/ghee. Add cumin seeds and let them splutter. Add minced garlic and sauté until brown.\n3. Add chopped onions and sauté until translucent. Stir in tomatoes and cook until soft.\n4. Pour the cooked lentils into the pan. Stir well and simmer for 5 minutes.\n5. Garnish with chopped fresh coriander and serve hot with steamed rice!"
            ),
            (
                'Aloo Gobbi (Potato & Cauliflower Sauté)', 190, 4, 28, 7, True, True, True, 25, 3, '🥔',
                "- 1 head Cauliflower (Gobbi), cut into florets\n- 2 Potatoes (Aloo), peeled and cubed\n- 1 Onion, sliced\n- 1 tsp Ginger, grated\n- 1/2 tsp Turmeric\n- 1 tsp Cumin seeds\n- 1 tbsp Olive Oil\n- Salt and Black Pepper to taste",
                "1. Heat olive oil in a pan. Add cumin seeds and allow them to crackle.\n2. Add sliced onions and grated ginger. Sauté until lightly golden.\n3. Add potato cubes, cauliflower florets, turmeric, salt, and black pepper. Stir well to coat the veggies.\n4. Cover with a lid and cook on low-medium heat for 15-20 minutes, stirring occasionally, until potatoes are tender.\n5. Uncover and cook for 3 minutes to let them crisp slightly. Serve hot!"
            ),
            (
                'Paneer Tikka Masala', 410, 20, 14, 30, True, False, True, 30, 2, '🍢',
                "- 200g Paneer, cubed\n- 1 Bell Pepper, cubed\n- 1 Onion, cubed\n- 1 cup Tomato Puree\n- 1/2 cup Cream\n- 1 tbsp Tandoori Masala\n- 1 tbsp Olive Oil\n- Salt to taste",
                "1. Toss paneer, bell pepper, and onion cubes in olive oil and Tandoori Masala.\n2. Air-fry or pan-sear the paneer and veggies until charred slightly (about 6-8 mins) and set aside.\n3. Heat a pan, add tomato puree, a pinch of salt, and simmer for 5 minutes.\n4. Stir in cream and let the sauce thicken slightly.\n5. Gently add the charred paneer, onion, and bell pepper. Simmer for 3 minutes and serve hot!"
            ),
            (
                'Masala Oats Khichdi (Healthy)', 260, 9, 38, 6, True, True, True, 15, 2, '🌾',
                "- 1 cup Oats\n- 1/2 cup Mixed vegetables (Broccoli, Tomato, Spinach)\n- 1/2 Onion, chopped\n- 1/2 tsp Turmeric\n- 1/2 tsp Cumin\n- 1 tsp Olive Oil\n- 2 cups Water\n- Salt to taste",
                "1. Heat olive oil in a pan. Sauté cumin seeds and chopped onions until soft.\n2. Add chopped tomatoes, broccoli, and spinach. Sauté for 3 minutes.\n3. Add oats, turmeric, salt, and water. Stir well.\n4. Bring to a boil, then reduce heat and simmer covered for 5-7 minutes until oats are soft and thick. Serve hot!"
            ),
            (
                'Egg Bhurji (Indian Scrambled Eggs)', 240, 16, 4, 18, True, True, True, 15, 2, '🍳',
                "- 3 Eggs, beaten\n- 1 Onion, finely chopped\n- 1 Tomato, finely chopped\n- 2 Green Chilies, sliced\n- 1/2 tsp Turmeric\n- 1 tsp Butter\n- Fresh Coriander\n- Salt and Pepper to taste",
                "1. Melt butter in a pan over medium heat. Sauté green chilies and chopped onions until golden.\n2. Add chopped tomatoes, turmeric, salt, and pepper. Cook until tomatoes are mushy.\n3. Pour in the beaten eggs and stir constantly to scramble them.\n4. Cook for 3-4 minutes until eggs are done but still moist.\n5. Garnish with chopped fresh coriander and serve warm with bread!"
            ),
            (
                'Jeera Rice (Cumin Rice)', 220, 4, 45, 3, False, True, True, 20, 3, '🍚',
                "- 1.5 cups Basmati Rice, washed\n- 1.5 tbsp Cumin seeds (Jeera)\n- 1 tbsp Butter or Olive Oil\n- 3 cups Water\n- Salt to taste",
                "1. Melt butter/oil in a pot. Add cumin seeds and let them sizzle until fragrant.\n2. Add Basmati rice and toast gently in the oil for 1 minute.\n3. Add 3 cups of water and salt. Bring to a rolling boil.\n4. Cover tightly, turn heat to lowest, and cook for 12 minutes.\n5. Turn off heat and let sit covered for 5 minutes. Fluff with a fork and serve!"
            ),
            (
                'Tandoori Grilled Chicken Skewers', 340, 36, 6, 12, True, True, True, 30, 2, '🍗',
                "- 350g Chicken Breast, cubed\n- 1 tbsp Yogurt\n- 1 tbsp Ginger Garlic Paste\n- 1 tbsp Garam Masala\n- 1/2 Lemon, juiced\n- 1 tsp Olive Oil\n- Salt to taste",
                "1. In a bowl, mix yogurt, ginger garlic paste, Garam Masala, lemon juice, olive oil, and salt.\n2. Toss chicken breast cubes in the marinade. Let sit for 15 minutes.\n3. Thread chicken onto skewers.\n4. Grill or pan-sear the skewers for 6 minutes on each side until fully cooked and slightly charred. Serve hot!"
            ),
            (
                'Chicken Hakka Noodles', 420, 24, 52, 10, False, False, True, 25, 2, '🍜',
                "- 150g Noodles (wheat or egg)\n- 150g Chicken Breast, sliced thin\n- 1 cup Shredded Cabbage & Bell Peppers\n- 2 cloves Garlic, minced\n- 1 tbsp Soy Sauce\n- 1 tbsp Olive Oil\n- Black Pepper and Salt to taste",
                "1. Boil noodles according to packet instructions, drain, toss in a few drops of oil, and set aside.\n2. Heat olive oil in a wok. Sauté minced garlic and sliced chicken until chicken is cooked through.\n3. Add shredded cabbage and bell peppers. Stir-fry on high heat for 2 minutes to keep them crunchy.\n4. Add the boiled noodles, soy sauce, salt, and black pepper.\n5. Toss vigorously on high heat for 2 minutes. Serve immediately!"
            ),
            (
                'Veg Fried Rice (Quick Home-Style)', 310, 6, 58, 5, False, True, True, 20, 2, '🍚',
                "- 2 cups Cooked Rice (cold)\n- 1 cup Mixed chopped veggies (Broccoli, Onion, Garlic)\n- 1 tbsp Soy Sauce\n- 1 tbsp Olive Oil\n- Salt and Pepper to taste",
                "1. Heat olive oil in a pan over high heat. Add minced garlic and chopped onions, sauté for 1 minute.\n2. Add chopped broccoli and sauté for 3 minutes until tender-crisp.\n3. Add cold cooked rice, break up any clumps, and toss.\n4. Drizzle soy sauce, salt, and pepper. Toss well and stir-fry on high heat for 3 minutes. Serve hot!"
            ),
            (
                'Chicken Fried Rice', 450, 28, 60, 9, False, False, True, 20, 2, '🍚',
                "- 2 cups Cooked Rice (cold)\n- 150g Chicken Breast, diced\n- 1 Egg, beaten\n- 1/2 cup Chopped Onions & Garlic\n- 1.5 tbsp Soy Sauce\n- 1 tbsp Olive Oil\n- Salt and Pepper to taste",
                "1. Heat oil in a pan. Cook diced chicken until cooked through and set aside.\n2. Pour beaten egg into the pan, scramble quickly, and set aside with the chicken.\n3. Add remaining oil, sauté garlic and onions for 1 minute.\n4. Add cold cooked rice, chicken, scrambled egg, and soy sauce. Stir-fry on high heat for 3 minutes. Season with salt and pepper!"
            ),
            (
                'Egg Fried Rice', 380, 14, 56, 11, False, True, True, 15, 2, '🍚',
                "- 2 cups Cooked Rice (cold)\n- 2 Eggs, beaten\n- 1/2 Onion, chopped\n- 2 cloves Garlic, minced\n- 1 tbsp Soy Sauce\n- 1 tbsp Butter or Olive Oil\n- Salt and Pepper to taste",
                "1. Melt butter/oil in a pan. Cook beaten eggs, scramble gently until soft, and remove from pan.\n2. Sauté minced garlic and onions for 1 minute until fragrant.\n3. Add cold cooked rice and scrambled eggs back into the pan.\n4. Drizzle soy sauce, season with salt and pepper, and stir-fry on high heat for 3 minutes. Serve hot!"
            ),
            (
                'Garlic Broccoli Stir-Fry', 140, 4, 12, 8, True, True, True, 15, 2, '🥦',
                "- 2 cups Broccoli florets\n- 3 cloves Garlic, sliced\n- 1 tsp Ginger, minced\n- 1 tbsp Olive Oil\n- 1 tbsp Soy Sauce\n- 2 tbsp Water",
                "1. Heat olive oil in a skillet over medium heat. Sauté sliced garlic and minced ginger until fragrant.\n2. Add broccoli florets and stir-fry for 1 minute.\n3. Add soy sauce and 2 tbsp water. Cover and steam for 3 minutes until broccoli is tender-crisp.\n4. Uncover and toss on high heat for 1 minute to evaporate excess water. Serve warm!"
            ),
            (
                'Sweet & Sour Tofu Sauté', 270, 14, 24, 12, True, True, True, 20, 2, '🟨',
                "- 200g Firm Tofu, pressed and cubed\n- 1 Bell Pepper, cubed\n- 1/2 Onion, cubed\n- 1 tbsp Soy Sauce\n- 1 tbsp Lemon juice\n- 1 tsp Honey or Maple Syrup\n- 1 tbsp Olive Oil",
                "1. Heat olive oil in a non-stick pan. Sear tofu cubes until golden on all sides (about 6 mins) and remove.\n2. Sauté onions and bell peppers for 3 minutes until soft.\n3. In a cup, mix soy sauce, lemon juice, and honey to create the sweet and sour glaze.\n4. Return tofu to the pan, pour the sauce, and toss on high heat until the glaze coats the tofu and thickens. Serve!"
            ),
            (
                'Ginger Garlic Soy Chicken Bowl', 490, 34, 48, 10, True, False, True, 25, 2, '🍗',
                "- 300g Chicken Breast, sliced\n- 1 cup Broccoli florets\n- 1 tbsp Ginger, minced\n- 2 cloves Garlic, minced\n- 1.5 tbsp Soy Sauce\n- 1 cup Cooked Rice\n- 1 tsp Olive Oil",
                "1. Heat olive oil in a pan. Sauté ginger and garlic until golden and fragrant.\n2. Add sliced chicken breast and cook for 6 minutes until browned.\n3. Stir in broccoli florets and soy sauce. Simmer covered for 4 minutes until broccoli is soft.\n4. Serve hot over a bed of cooked rice!"
            ),
            (
                'Classic Roast Chicken & Vegetables', 430, 38, 22, 16, True, True, True, 50, 2, '🍗',
                "- 350g Chicken Breast\n- 1 Potato, cubed\n- 1 cup Broccoli florets\n- 1 tbsp Olive Oil\n- 1/2 Lemon\n- Salt and Pepper to taste",
                "1. Preheat oven to 200C (or prepare a deep skillet).\n2. Rub chicken breast with olive oil, lemon juice, salt, and pepper.\n3. Roast the chicken breast and potato cubes for 35 minutes.\n4. Add broccoli florets during the last 10 minutes of roasting.\n5. Slice the juicy chicken and serve alongside the roasted veggies!"
            ),
            (
                'Tuna Salad Sandwich (Home-Style)', 350, 26, 28, 12, False, True, True, 10, 1, '🥪',
                "- 1 can Tuna in water, drained\n- 2 slices Bread (whole wheat)\n- 1 tbsp Yogurt (as healthy mayo substitute)\n- 1/2 Tomato, sliced\n- Spinach leaves\n- Salt and Pepper to taste",
                "1. In a bowl, mix drained tuna, yogurt, salt, and black pepper.\n2. Toast two slices of whole wheat bread.\n3. Spread the tuna salad mixture onto one slice of bread.\n4. Layer with fresh tomato slices and spinach leaves. Top with the second slice and serve!"
            ),
            (
                'High-Protein Scrambled Eggs on Toast', 290, 18, 22, 12, True, True, True, 10, 1, '🍞',
                "- 2 Eggs + 1 Egg White\n- 1 slice Bread (whole wheat)\n- 1 tsp Butter\n- Spinach leaves\n- Salt and Pepper to taste",
                "1. Beat eggs and egg white with salt and pepper.\n2. Melt butter in a non-stick pan over medium-low heat.\n3. Pour in eggs and stir continuously to cook scrambled eggs until creamy and set.\n4. Toast bread, layer spinach leaves on toast, and top with scrambled eggs. Enjoy immediately!"
            ),
            (
                'Creamy Oatmeal Honey Berry Bowl', 310, 10, 52, 6, False, True, True, 10, 1, '🍓',
                "- 1 cup Oats\n- 1.5 cups Milk or Soy Milk\n- 1 tbsp Honey\n- 1/2 cup Mixed Berries (blueberries, raspberries)\n- Pinch of Cinnamon",
                "1. Cook oats in milk over medium heat for 5-6 minutes until thick and creamy.\n2. Pour oatmeal into a serving bowl.\n3. Top with fresh mixed berries and cinnamon.\n4. Drizzle with sweet honey and serve warm!"
            ),
            (
                'Easy Home-Style Shepherd\'s Pie', 480, 32, 42, 18, False, True, True, 45, 4, '🥧',
                "- 400g Minced Chicken or Beef\n- 2 cups Potatoes, mashed\n- 1/2 Onion, chopped\n- 1/2 cup Tomato Puree\n- 1 tbsp Olive Oil\n- Salt and Pepper to taste",
                "1. Sauté chopped onions in olive oil until soft. Add minced meat and cook until fully browned.\n2. Add tomato puree, salt, and pepper. Simmer for 10 minutes.\n3. Spread the cooked meat mixture into the bottom of a baking dish.\n4. Cover with a thick, smooth layer of garlic mashed potatoes.\n5. Bake at 200C for 20 minutes until potato top is golden and bubbling. Serve hot!"
            ),
            (
                'Pan-Seared Lemon Herb Salmon', 380, 34, 4, 22, True, True, True, 20, 2, '🐟',
                "- 2 Salmon fillets\n- 1/2 Lemon, sliced\n- 1 tsp Dried herbs (rosemary/thyme)\n- 1 tbsp Olive Oil\n- Salt and Pepper to taste",
                "1. Season salmon fillets with dried herbs, salt, and black pepper.\n2. Heat olive oil in a pan over medium-high heat. Sear salmon skin-side down for 4 minutes.\n3. Flip and cook for another 3 minutes.\n4. Squeeze fresh lemon juice over the top, cover with lemon slices, and let rest for 1 minute before serving!"
            ),
            (
                'Garlic Mashed Potatoes & Grilled Chicken', 460, 35, 34, 12, True, True, True, 35, 2, '🍽️',
                "- 2 Chicken Breasts\n- 2 Potatoes, peeled and cubed\n- 1 tbsp Butter\n- 2 cloves Garlic, minced\n- 1 tbsp Olive Oil\n- Salt and Pepper to taste",
                "1. Boil potato cubes in salted water for 15 minutes until fork-tender, then drain and mash with butter and garlic.\n2. Season chicken breasts with olive oil, salt, and pepper.\n3. Grill or pan-sear chicken for 6 minutes on each side until fully cooked.\n4. Slice grilled chicken and serve over the warm garlic mashed potatoes!"
            )
        ]
        
        cursor.executemany(
            """INSERT INTO Recipes 
               (recipe_name, calories, protein_g, carbs_g, fats_g, is_diabetic_safe, is_low_sodium, is_pcos_friendly, prep_time_mins, servings, emoji, ingredients_text, instructions) 
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            recipes_data
        )
        
        # Build RecipeIngredients links dynamically based on matching names in ingredients_text
        cursor.execute("SELECT ingredient_id, ingredient_name FROM Ingredients")
        ingredients_map = {row[1].lower(): row[0] for row in cursor.fetchall()}
        
        cursor.execute("SELECT recipe_id, recipe_name, ingredients_text FROM Recipes")
        recipes_list = cursor.fetchall()
        
        links = []
        for r_id, r_name, r_ing_text in recipes_list:
            text_lower = r_ing_text.lower()
            mapped = False
            for ing_name, ing_id in ingredients_map.items():
                if ing_name in text_lower:
                    links.append((r_id, ing_id))
                    mapped = True
            # Fallback mapping to Chicken Breast if no specific matched words
            if not mapped:
                links.append((r_id, 1))
                
        cursor.executemany("INSERT IGNORE INTO RecipeIngredients (recipe_id, ingredient_id) VALUES (%s, %s)", links)
            
        conn.commit()
        cursor.close()
        conn.close()
        print("[NutriSync DB] Database successfully created and seeded!")
    except mysql.connector.Error as err:
        print(f"[NutriSync DB ERROR] Failed to initialize database: {err.msg}")

# Initialize Database
init_db()

# ==========================================
# PAGE ROUTING (TEMPLATES SERVER)
# ==========================================
@app.route('/')
@app.route('/index.html')
@app.route('/index')
def serve_index():
    return render_template('index.html')

@app.route('/kitchen.html')
@app.route('/kitchen')
def serve_kitchen():
    return render_template('kitchen.html')

@app.route('/onboarding.html')
@app.route('/onboarding')
def serve_onboarding():
    return render_template('onboarding.html')

@app.route('/wellness.html')
@app.route('/wellness')
def serve_wellness():
    # Redirect cleanly to homepage since wellness has migrated to index.html
    return render_template('index.html')

# ==========================================
# API 1: HEALTH METRICS CALCULATOR
# ==========================================
@app.route('/api/calculate_health', methods=['POST'])
def calculate_health():
    data = request.json or {}
    
    weight = float(data.get('weight_kg', 0))
    height = float(data.get('height_cm', 0))
    age = int(data.get('age', 0))
    gender = data.get('gender', 'Male')
    activity = data.get('activity_level', 'sedentary')

    # Calculate BMI
    height_m = height / 100
    bmi = round(weight / (height_m * height_m), 1)

    # Calculate BMR using the Harris-Benedict Equation
    if gender.lower() == 'male':
        bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age)
    elif gender.lower() == 'female':
        bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age)
    else:
        bmr = 250.0 + (11.0 * weight) + (4.0 * height) - (5.0 * age)
    
    # Calculate TDEE based on activity multipliers
    multipliers = {
        'sedentary': 1.2,
        'lightly_active': 1.375,
        'moderately_active': 1.55,
        'very_active': 1.725,
        'super_active': 1.9
    }
    tdee = int(bmr * multipliers.get(activity, 1.2))

    return jsonify({
        "bmi": bmi, 
        "bmr": int(bmr), 
        "tdee": tdee
    })

# ==========================================
# API 2: MEDICAL-FILTERED RECIPE SEARCH
# ==========================================
@app.route('/api/search_recipes', methods=['POST'])
def search_recipes():
    data = request.json or {}
    ingredients = data.get('ingredients', [])
    user_id = data.get('user_id', None) 

    if not ingredients:
        return jsonify([])

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    user_conditions = []
    # 1. Fetch logged-in user medical conditions dynamically
    if user_id:
        cursor.execute("""
            SELECT mc.condition_name 
            FROM MedicalConditions mc
            JOIN UserMedicalConditions umc ON mc.condition_id = umc.condition_id
            WHERE umc.user_id = %s
        """, (user_id,))
        user_conditions = [row['condition_name'] for row in cursor.fetchall()]

    # 2. Build the base query for matching ingredients
    format_strings = ','.join(['%s'] * len(ingredients))
    query = f"""
        SELECT r.recipe_id, r.recipe_name, r.calories, r.protein_g, r.carbs_g, r.fats_g, r.prep_time_mins, r.servings, r.emoji, r.ingredients_text, r.instructions
        FROM Recipes r
        JOIN RecipeIngredients ri ON r.recipe_id = ri.recipe_id
        JOIN Ingredients i ON ri.ingredient_id = i.ingredient_id
        WHERE i.ingredient_name IN ({format_strings})
    """
    
    # 3. Dynamically append medical safety filters based on logged-in user profile
    if 'Diabetes' in user_conditions:
        query += " AND r.is_diabetic_safe = TRUE"
    if 'Hypertension' in user_conditions:
        query += " AND r.is_low_sodium = TRUE"
    if 'PCOS' in user_conditions:
        query += " AND r.is_pcos_friendly = TRUE"

    # Group by recipe to avoid duplicates and order by most matched ingredients
    query += " GROUP BY r.recipe_id ORDER BY COUNT(i.ingredient_id) DESC"
    
    cursor.execute(query, tuple(ingredients))
    recipes = cursor.fetchall()

    cursor.close()
    conn.close()

    return jsonify(recipes)

# ==========================================
# API 3: USER SIGN UP & AUTHENTICATION
# ==========================================
@app.route('/api/register', methods=['POST'])
def register():
    data = request.json or {}
    username = data.get('username', '').strip()
    email = data.get('email', '').strip()
    password = data.get('password', '').strip()
    conditions = data.get('conditions', []) 
    
    if not username or not email or not password:
        return jsonify({"error": "Missing required fields"}), 400
        
    pw_hash = generate_password_hash(password)
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        # Create user
        cursor.execute(
            "INSERT INTO Users (username, email, password_hash) VALUES (%s, %s, %s)",
            (username, email, pw_hash)
        )
        user_id = cursor.lastrowid
        
        # Link medical conditions
        if conditions:
            for cond_name in conditions:
                cursor.execute("SELECT condition_id FROM MedicalConditions WHERE condition_name = %s", (cond_name,))
                row = cursor.fetchone()
                if row:
                    cond_id = row[0]
                    cursor.execute(
                        "INSERT INTO UserMedicalConditions (user_id, condition_id) VALUES (%s, %s)",
                        (user_id, cond_id)
                    )
                    
        conn.commit()
        return jsonify({
            "message": "User registered successfully!",
            "user": {
                "user_id": user_id,
                "username": username,
                "email": email,
                "conditions": conditions,
                "onboarding_completed": False
            }
        }), 201
        
    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1062: 
            return jsonify({"error": "Username or email already exists"}), 409
        return jsonify({"error": f"Database error: {err.msg}"}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json or {}
    email = data.get('email', '').strip()
    password = data.get('password', '').strip()
    
    if not email or not password:
        return jsonify({"error": "Missing email or password"}), 400
        
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        # Find user
        cursor.execute(
            "SELECT * FROM Users WHERE email = %s",
            (email,)
        )
        user = cursor.fetchone()
        
        if not user or not check_password_hash(user['password_hash'], password):
            return jsonify({"error": "Invalid email or password"}), 401
            
        # Get conditions
        cursor.execute("""
            SELECT mc.condition_name 
            FROM MedicalConditions mc
            JOIN UserMedicalConditions umc ON mc.condition_id = umc.condition_id
            WHERE umc.user_id = %s
        """, (user['user_id'],))
        conditions = [row['condition_name'] for row in cursor.fetchall()]

        # Query onboarding completeness
        cursor.execute("SELECT COUNT(*) as cnt FROM HealthProfiles WHERE user_id = %s", (user['user_id'],))
        has_profile = cursor.fetchone()
        onboarding_completed = (has_profile['cnt'] > 0) if has_profile else False
        
        return jsonify({
            "message": "Login successful!",
            "user": {
                "user_id": user['user_id'],
                "username": user['username'],
                "email": user['email'],
                "conditions": conditions,
                "onboarding_completed": onboarding_completed
            }
        }), 200
        
    except mysql.connector.Error as err:
        return jsonify({"error": f"Database error: {err.msg}"}), 500
    finally:
        cursor.close()
        conn.close()

# ==========================================
# API 4: AI CONTEXTUAL NUTRITION ASSISTANT
# ==========================================
def generate_expert_ai_response(message, ingredients, profile):
    msg_lower = message.lower()
    
    weight = profile.get('weight_kg')
    height = profile.get('height_cm')
    age = profile.get('age')
    gender = profile.get('gender')
    activity = profile.get('activity_level')
    bmi = profile.get('bmi')
    tdee = profile.get('tdee')
    bmr = profile.get('bmr')
    
    if msg_lower in ['hello', 'hi', 'hey', 'greetings', 'hola', 'sup', 'yo']:
        greet = "Hello! I am **NutriBot**, your AI Nutritionist & Culinary Assistant. 🥗✨\n\n"
        if ingredients:
            greet += f"I see you currently have some fresh ingredients on hand: **{', '.join(ingredients)}**! "
        if bmi and tdee:
            greet += f"I also have your active health profile loaded (BMI: **{bmi}**, TDEE: **{tdee} kcal**). "
        
        greet += "\n\nHow can I help you today? You can ask me to:\n"
        greet += "- 🍽️ *Suggest recipes using your active ingredients*\n"
        greet += "- 📉 *Design a caloric deficit plan based on your TDEE*\n"
        greet += "- 🦾 *Recommend macronutrient ratios for your active level*\n"
        greet += "- 🧄 *Give you cooking hacks and substitutions*"
        return greet

    if 'recipe' in msg_lower or 'suggest' in msg_lower or 'cook' in msg_lower or 'eat' in msg_lower or 'make' in msg_lower:
        if ingredients:
            ing_str = ", ".join(ingredients)
            return f"""✦ **AI-Powered Culinary Recommendation** 🍳
            
Based on your active ingredients — **{ing_str}** — I have designed a perfectly optimized, macro-balanced recipe:

### 🥘 Bioluminescent Herb-Infused Nourish Bowl
*A vibrant, high-performance dish designed to fuel recovery and keep you energized.*

* **Estimated Time:** 15–20 minutes
* **Macronutrients:** ~480 kcal · 32g Protein · 48g Carbs · 14g healthy Fats

#### 🛒 Ingredients:
* **Base:** {' + '.join(ingredients[:3])} (or what you have)
* **Pantry Staples:** Olive oil, sea salt, cracked black pepper, garlic cloves.

#### 🍳 Steps:
1. **Prep Base:** Thoroughly wash and prepare your **{ingredients[0]}** (and other vegetables). Chop into bite-sized pieces.
2. **Sauté:** Heat 1 tbsp of olive oil in a non-stick pan over medium heat. Sauté minced garlic until fragrant, then add the **{ingredients[1] if len(ingredients) > 1 else 'rest of ingredients'}** and cook for 5–7 mins.
3. **Assemble:** Toss with your remaining ingredients, season with black pepper and a splash of lemon juice.

💡 *Pro-Tip:* To boost protein, toss in a soft-boiled egg (🥚) or some grilled chicken breast (🍗)!"""
        else:
            return """✦ **AI Nutritionist Advice** 🥦
            
I'd love to suggest a custom recipe, but your ingredient board is empty! 

Type some ingredients in the search box on the homepage (like **Chicken, Spinach, Tomato, or Rice**), and press Enter. Then ask me this question again, and I will instantly formulate a gourmet recipe based *exactly* on what you have! 

Alternatively, tell me what meal you're craving (e.g. *\"Suggest a healthy high-protein breakfast\"*)."""

    if 'bmi' in msg_lower or 'tdee' in msg_lower or 'calories' in msg_lower or 'bmr' in msg_lower or 'weight' in msg_lower:
        if bmi and tdee:
            w_val = float(weight) if weight else 70.0
            t_val = int(tdee)
            prot_g = int(w_val * 2.0)
            fat_g = int((t_val * 0.25) / 9)
            carb_g = int((t_val - (prot_g * 4) - (fat_g * 9)) / 4)
            
            return f"""✦ **AI Health Profile Diagnostics** 📊
            
Here is your personalized nutritional blueprint based on your calculated stats:

* **Weight / Height:** {w_val} kg / {height} cm ({gender}, {age} yrs)
* **Body Mass Index (BMI):** **{bmi}** — *{ 'Healthy Range' if float(bmi) < 25 else 'Slightly Elevated' }*
* **Total Daily Energy Expenditure (TDEE):** **{tdee} kcal/day**

#### ⚡ Suggested Caloric Targets:
1. **Fat Loss (Deficit):** **{t_val - 500} kcal/day** (Steady, sustainable loss)
2. **Weight Maintenance:** **{t_val} kcal/day** (Consistent energy and shape)
3. **Clean Bulk (Surplus):** **{t_val + 300} kcal/day** (Muscle growth with minimal fat)

#### 🥗 Daily Macronutrient Split (Maintenance):
* **Protein:** **{prot_g}g** (~{int((prot_g * 4 / t_val) * 100)}% · Muscle repair)
* **Fats:** **{fat_g}g** (~25% · Hormonal health & energy)
* **Carbohydrates:** **{carb_g}g** (~{int((carb_g * 4 / t_val) * 100)}% · Glycogen replenishment)

💡 *How to proceed:* If your goal is fat loss, aim for a 500-calorie deficit. Keep protein high to protect lean mass!"""
        else:
            return """✦ **AI Nutritionist Coach** 📐
            
I can provide a highly precise caloric and macronutrient breakdown for you, but I don't have your measurements yet!

Go to the **Wellness Dashboard**, select the **BMI Calculator** tab, adjust the height/weight/age sliders, and click **Calculate**. Once calculated, I'll instantly read your profile and construct a complete daily nutrition blueprint!"""

    if 'protein' in msg_lower or 'bulk' in msg_lower or 'muscle' in msg_lower:
        w_val = float(weight) if weight else 70.0
        prot_target = int(w_val * 2.0)
        return f"""✦ **AI Muscle & Strength Advisor** 🦾
        
For your active lifestyle, protein is the key to recovery and lean mass retention. 

* **Your Daily Protein Target:** **{prot_target}g** (based on 2.0g per kg of bodyweight)

#### 🍗 Top-Tier Protein Sources:
1. **Animal-Based:** Chicken Breast (31g/100g), Salmon (22g/100g), Whole Eggs (6g per egg).
2. **Plant-Based:** Firm Tofu (15g/100g), Lentils (9g/100g cooked), Tempeh (20g/100g).
3. **Quick Fuel:** Whey or Vegan Pea isolate (~25g per scoop).

*AI Recommendation:* Try to space your protein intake into **3-4 servings of 30-40g** throughout the day. This keeps Muscle Protein Synthesis (MPS) optimized!"""

    if 'diabetic' in msg_lower or 'diabetes' in msg_lower or 'sugar' in msg_lower:
        return """✦ **AI Clinical Nutrition Guide** 🩺
        
Managing blood glucose requires a highly structured, low-glycemic eating pattern. 

#### 🥗 Key Dietary Principles:
1. **Glycemic Control:** Focus on complex, fiber-rich carbs (oats, quinoa, sweet potato) instead of refined grains or sugars.
2. **Buffering Carbs:** Always pair carbohydrates with a healthy fat or protein source. This significantly slows down glucose absorption and prevents insulin spikes.
3. **Hydration:** Aim for 3L+ of water daily to assist renal clearance.

*Note:* If you select **Diabetes** or similar conditions in your user profile, NutriSync will automatically filter recipe searches to show *only* low-carb, low-sodium, and diabetic-safe options on the homepage!"""

    if 'pcos' in msg_lower or 'hormon' in msg_lower:
        return """✦ **AI Clinical Nutrition Guide** 🩺
        
PCOS dietary management revolves around managing **insulin sensitivity** and lowering systemic inflammation.

#### 🥑 Optimal PCOS Guidelines:
* **Low Glycemic Index:** Swap white rice, bread, and sugar for quinoa, leafy greens, wild fish, and avocado.
* **Anti-Inflammatory Fats:** Emphasize omega-3 rich oils, olive oil, walnuts, and chia seeds.
* **Inositol-Rich Foods:** Incorporate citrus fruits, beans, and organic eggs.

*NutriSync Feature:* When PCOS filtering is activated in our database, our search engine dynamically highlights antioxidant-rich, endocrine-supportive recipes."""

    if 'hypertension' in msg_lower or 'sodium' in msg_lower or 'salt' in msg_lower or 'heart' in msg_lower:
        return """✦ **AI Heart Health Guide** 🩺
        
Supporting cardiovascular function means keeping sodium in check and potassium high.

#### 🫀 Key Rules:
* **Sodium Target:** Keep intake below 1,500mg daily.
* **DASH Protocol:** Emphasize leafy greens, berries, beets (natural nitric oxide boosters), and lean poultry.
* **Substitutions:** Swap table salt for garlic powder, onion powder, lemon juice, or fresh herbs like rosemary and thyme.

*NutriSync Feature:* Activating the Hypertension filter forces our recipe engine to filter out high-sodium ingredients and highlight heart-healthy alternatives!"""

    return """✦ **AI Wellness Assistant** 🔮
    
That's a fantastic question! As your personal dietitian, here is what I recommend focusing on:

1. **Hydration:** Ensure you consume at least 30-35ml of water per kg of bodyweight daily.
2. **Whole Foods:** Keep 80% of your daily intake from single-ingredient, unprocessed foods.
3. **Consistency:** Small daily habits are far more effective than short-term extreme diets.

Tell me more about your specific wellness goals (e.g. *\"How do I lose fat?\"*, *\"Suggest a snack\"*, or *\"Explain how BMR works\"*) and I'll give you a tailored response!"""

@app.route('/api/ai_chat', methods=['POST'])
def ai_chat():
    data = request.json or {}
    message = data.get('message', '').strip()
    ingredients = data.get('ingredients', [])
    profile = data.get('profile', {})
    
    if not message:
        return jsonify({"response": "I didn't receive any message. How can I help you?"})
        
    response_text = generate_expert_ai_response(message, ingredients, profile)
    return jsonify({"response": response_text})

@app.route('/api/save_profile', methods=['POST'])
def save_profile():
    data = request.json or {}
    user_id = data.get('user_id')
    height = float(data.get('height_cm', 0))
    weight = float(data.get('weight_kg', 0))
    age = int(data.get('age', 0))
    gender = data.get('gender', 'Male')
    activity = data.get('activity_level', 'sedentary')
    conditions = data.get('conditions', [])

    if not user_id or not height or not weight or not age:
        return jsonify({"error": "Missing required fields"}), 400

    # Calculate BMI
    height_m = height / 100
    bmi = round(weight / (height_m * height_m), 1)

    # Calculate BMR
    if gender.lower() == 'male':
        bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age)
    elif gender.lower() == 'female':
        bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age)
    else:
        bmr = 250.0 + (11.0 * weight) + (4.0 * height) - (5.0 * age)

    # Calculate TDEE
    multipliers = {
        'sedentary': 1.2,
        'lightly_active': 1.375,
        'moderately_active': 1.55,
        'very_active': 1.725,
        'super_active': 1.9
    }
    tdee = int(bmr * multipliers.get(activity, 1.2))
    bmr = int(bmr)

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        # Insert/Replace into HealthProfiles
        cursor.execute("""
            INSERT INTO HealthProfiles (user_id, height_cm, weight_kg, age, gender, activity_level, bmi, bmr, tdee)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
                height_cm = VALUES(height_cm),
                weight_kg = VALUES(weight_kg),
                age = VALUES(age),
                gender = VALUES(gender),
                activity_level = VALUES(activity_level),
                bmi = VALUES(bmi),
                bmr = VALUES(bmr),
                tdee = VALUES(tdee)
        """, (user_id, height, weight, age, gender, activity, bmi, bmr, tdee))

        # Update UserMedicalConditions
        cursor.execute("DELETE FROM UserMedicalConditions WHERE user_id = %s", (user_id,))
        if conditions:
            for cond_name in conditions:
                cursor.execute("SELECT condition_id FROM MedicalConditions WHERE condition_name = %s", (cond_name,))
                row = cursor.fetchone()
                if row:
                    cond_id = row[0]
                    cursor.execute(
                        "INSERT IGNORE INTO UserMedicalConditions (user_id, condition_id) VALUES (%s, %s)",
                        (user_id, cond_id)
                    )

        conn.commit()
        return jsonify({
            "message": "Profile saved successfully!",
            "profile": {
                "user_id": user_id,
                "height_cm": height,
                "weight_kg": weight,
                "age": age,
                "gender": gender,
                "activity_level": activity,
                "bmi": bmi,
                "bmr": bmr,
                "tdee": tdee,
                "conditions": conditions
            }
        }), 200

    except mysql.connector.Error as err:
        conn.rollback()
        return jsonify({"error": f"Database error: {err.msg}"}), 500
    finally:
        cursor.close()
        conn.close()

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)