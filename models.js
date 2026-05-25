import { DataTypes, Sequelize } from "sequelize";

const db = new Sequelize({
    dialect: 'sqlite',
    storage: './storage/storage.sqlite',
    logging: false
})


const Users = db.define('users', {
    username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    }, 
    password: {
        type: DataTypes.STRING,
        allowNull: false
    }
})


const Posts = db.define('posts', {
    title: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    description: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    text: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    img: {
        type: DataTypes.STRING,
        allowNull: false,
    }
})

Users.hasMany(Posts)
Posts.belongsTo(Users)

export {db, Users, Posts}