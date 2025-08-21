const { Schema, model } =  require( "mongoose" );

const userSchema = new Schema({
  username: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  history: {
    type: Object,
    default: {},
  },
  targets: {
    type: Object,
    default: {},
  },
  restrictions: {
    type: Object,
    default: {},
  },
  savedMeals: {
    type: Array,
    default: [],
  }
});

const User = model("users", userSchema);

module.exports = User;