const { Schema, model } = require("mongoose");

/* This schema isn't really needed but it is provided for reference
 so that you know how the collection is laid out  */

const menuSchema = new Schema({
  last_updated: {
    type: Date,
    required: true,
  },
  menu: {
    type: Boolean,
    required: true,
  },
  data: {
    type: Object,
    required: true,
  },
});

module.exports = model("menu", menuSchema);
