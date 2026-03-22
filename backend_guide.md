# Backend Setup Guide (Flask + MySQL)

Here is everything you need to transition your frontend into a fully functional backend system. 

## 1. The ChatGPT Prompt

Copy and paste the entire prompt below into ChatGPT. It provides ChatGPT with all the context about the frontend we just built and explicitly asks it to generate the Flask code and set up the MySQL database.

***

**Prompt for ChatGPT:**

> I have built a frontend for a "Mess Management System" (Campus Eats) using HTML, CSS, and Vanilla JavaScript. I now need you to write a complete Python Flask backend using `Flask-SQLAlchemy` (for MySQL) and `Flask-JWT-Extended` (for authentication).
> 
> **System Features:**
> 1. **Authentication:** Users can register, verify their email (you can use a mock OTP or simple email verification link setup), and log in. Once logged in, they get a JWT token.
> 2. **Canteen System:** Users can add `menu_items` to their cart and place an order. This generates a token number and adds the total to their `canteen_balance`.
> 3. **Hostel Mess System:** Users can select their daily meals (Breakfast = ₹20, Lunch = ₹40, Dinner = ₹35). Doing so adds to their `mess_balance`.
> 4. **Payment System:** Users can see their combined due (Canteen + Mess) and click "Pay Now", which creates a payment record and resets their balances to 0.
> 5. **Feedback System:** Users can leave a star rating and comment on the food/service.
> 
> **Tasks for you:**
> 1. Write the `models.py` using SQLAlchemy for the following entities: `User`, `MenuItem`, `CanteenOrder`, `CanteenOrderItem`, `MessMeal`, [Payment](file:///c:/Users/vedkh/Desktop/SEM%204/BMD/Project%20Prototype%20%28high%20fidelity%29/script.js#319-345), and [Feedback](file:///c:/Users/vedkh/Desktop/SEM%204/BMD/Project%20Prototype%20%28high%20fidelity%29/script.js#486-502).
> 2. Write the main Flask `app.py` with blueprints/routes for:
>    - `POST /api/auth/register`
>    - `POST /api/auth/verify-email`
>    - `POST /api/auth/login`
>    - `GET /api/menu`
>    - `POST /api/canteen/order`
>    - `POST /api/mess/meal`
>    - `GET /api/user/balances`
>    - `POST /api/payment/pay`
>    - `POST /api/feedback`
> 3. Set up the `config.py` for a MySQL database connection (`mysql+pymysql://user:pass@localhost/mess_db`).
> 4. Give me instructions on how to set up the MySQL database, install relationships, and run the Flask server.
> 
> Please ensure the code is production-ready, well-commented, and uses Flask-CORS so my vanilla JS frontend can communicate with it!

***

## 2. MySQL Database Schema

For your reference, here is the relational schema your backend will use to replace the current `localStorage` setup.

### `users`
- `id` (INT, Primary Key, Auto Increment)
- `name` (VARCHAR)
- `email` (VARCHAR, Unique)
- `password_hash` (VARCHAR)
- `is_verified` (BOOLEAN, default: False)
- `canteen_balance` (DECIMAL, default: 0.00)
- `mess_balance` (DECIMAL, default: 0.00)
- `created_at` (TIMESTAMP)

### `menu_items`
- `id` (INT, Primary Key)
- `name` (VARCHAR)
- `price` (DECIMAL)
- `is_popular` (BOOLEAN)

### `canteen_orders`
- `id` (INT, Primary Key)
- `user_id` (INT, Foreign Key -> `users.id`)
- `token_number` (VARCHAR)
- `total_amount` (DECIMAL)
- `created_at` (TIMESTAMP)

### `canteen_order_items`
- `id` (INT, Primary Key)
- `order_id` (INT, Foreign Key -> `canteen_orders.id`)
- `menu_item_id` (INT, Foreign Key -> `menu_items.id`)
- `quantity` (INT)
- `price_at_time_of_order` (DECIMAL)

### `mess_meals`
- `id` (INT, Primary Key)
- `user_id` (INT, Foreign Key -> `users.id`)
- `meal_type` (ENUM: 'Breakfast', 'Lunch', 'Dinner')
- `price` (DECIMAL)
- `date_selected` (DATE)

### `payments`
- `id` (INT, Primary Key)
- `user_id` (INT, Foreign Key -> `users.id`)
- `canteen_amount_paid` (DECIMAL)
- `mess_amount_paid` (DECIMAL)
- `total_paid` (DECIMAL)
- `payment_date` (TIMESTAMP)

### `feedbacks`
- `id` (INT, Primary Key)
- `user_id` (INT, Foreign Key -> `users.id`)
- `rating` (INT, 1-5)
- `category` (VARCHAR)
- `comment` (TEXT)
- `created_at` (TIMESTAMP)
