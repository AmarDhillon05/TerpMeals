require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
const cors = require("cors");

const corsOptions = {
  origin: "*", // or replace with ['http://localhost:8081'] for more security
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));


const User = require("./models/user.model.js");
const bcrypt = require("bcrypt");

require("./config/db.config")();

app.get("/api", (req, res) => {
  res.send("We are the waves");
});


app.get("/api/users", async (req, res) => {
  res.send("Glory to the league")
})






app.get("/api/get-meals-info", async (req, res) => {
  console.log("Got a meal request")
  try {
    const menu = mongoose.connection.useDb("TerpMeals").collection("menu");
    const data = await menu.findOne({});
    res.status(200).json(data);
  } catch (e) {
    console.log(e.message);
    res.status(500).json({ message: e.message });
  }
});

app.get("/api/get-nutrition", async (req, res) => {
  try {
    const nut = mongoose.connection.useDb("TerpMeals").collection("nutrition cache");
    const data = await nut.findOne({});
    res.status(200).json(data);
  } catch (e) {
    console.log(e.message);
    res.status(500).json({ message: e.message });
  }
});


app.get("/api/get-tags", async (req, res) => {
  try {
    const menu = mongoose.connection.useDb("TerpMeals").collection("menu")
    const data  = await menu.findOne({});
    
    let tags = []
    Object.values(data.data).forEach(dhall => {
      Object.keys(dhall).filter(x => x != "name" && x != "link").forEach(key => {
        Object.values(dhall[key]).forEach(subcat => {
          Object.values(subcat).forEach(meal => {
            Object.values(meal).forEach(mtags => {
              mtags.forEach(tag => {
                if (!tag.includes("https") && !tags.includes(tag)) { tags.push(tag) }
              })
            })
          })
        })
      })
    });

    res.status(200).json(tags)
  } catch (e) {
    console.log(e.message);
    res.status(500).json({ message: e.message })
  }
})





app.post("/api/users/create", async (req, res) => {
  console.log("Got a create request")
  try {
    console.log(req.body)
    if (req.body.username && req.body.password && req.body.email) {
      let password = await bcrypt.hash(req.body.password, 3);
      const body = {
        username: req.body.username,
        password : password,
        email : req.body.email
      };

      const user = await User.create(body);
      res.status(200).json({ user, success: true });
    }
  } catch (e) {
    console.log(e.message)
    res.json({ error: "An error occured during creating this account" });
  }
});

app.post("/api/users/sign-in", async (req, res) => {
  try {
    let user = await User.findOne({ username: req.body.username });

    if (!user) return res.json({ error: "User cannot be found" });

    if (req.body.username && req.body.password) {
      if (!(await bcrypt.compare(req.body.password, user.password)))
        return res.json({ error: "Incorrect credentials" });
      else {
        res.status(200).json({ user, success: true });
      }
    }
  } catch (e) {
    console.log(e.message)
    res.json({ error : "Error while logging in, try again later" });
  }
});

app.post("/api/users/get-user-data", async (req, res) => {
  try {
    if (req.body.email) {
      let user = await User.findOne({ email: req.body.email });
      if (!user) return res.status(404).json({ error: "user cannot be found" });
      res.status(200).json({ user, success: true });
    }
    else if(req.body.username){
      let user = await User.findOne({ username: req.body.username });
      if (!user) return res.status(404).json({ error: "user cannot be found" });
      res.status(200).json({ user, success: true });
    }
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
})

app.put("/api/users/update/:id", async (req, res) => {
  try {
    let user = await User.findByIdAndUpdate(req.params.id, req.body);
    res.status(200).json({ user, success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});




app.listen(2022, () => {
  console.log("listening on port 2022");
});


module.exports = app
