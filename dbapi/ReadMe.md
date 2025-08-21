# TerpMeals Database API 
## This API serves as a backend framework to the React Native app. 
- Returns Meals and Macro Information (`menu` collection)
- Authenticates and perform CRUD operations for users on TerpMeals (`user` collection)

## Entry Points
Here are the list of entry points available

### Available
Active entry points as of now. 

- **GET** `/api/get-meals-info` -  returns the list of meals and macros available today. 

## To Do (Planned as of Now)
Here are the list of endpoints we have to implement. 

- **POST** `/api/users/create` - creates a user using bcrypt + jwt? 
- **POST** `/api/users/sign-in` - authenticates users using bcrypt + jwt? 
- **PUT** `/api/users/update` - Updates user information 
- **DELETE** `/api/users/delete` - Deletes user information 


More API routes will be available or planned. 