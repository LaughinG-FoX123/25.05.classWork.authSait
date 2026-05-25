import cookieParser from 'cookie-parser';
import express from 'express'
import { db, Users } from './models.js';
import bcrypt from 'bcryptjs';
import JWT from 'jsonwebtoken'

const app = express()
const SECRET_KEY = 'wadrgthyhfrs213jksgv'


app.set('view engine', 'ejs');
app.use(express.urlencoded())
app.use(cookieParser())
app.use(express.static('./assets'))


// РЕГИСТРАЦИЯ
app.get('/registration', (req, res) => {
    res.render('registration', {error: null})
})

app.post('/registration', async (req, res) => {
    try {
        const {username, password} = req.body

        if(!username || !password)
            throw new Error('Заполните все поля')

        const hashedPassword = await bcrypt.hash(password, 10)
        await Users.create({
            username,
            password: hashedPassword
        })
        res.redirect('/login')
    } catch (e) {
        e.message === 'Validation error' ?
        res.render('registration', {error: "Пользователь с таким именем уже существует"}) :
        res.render('registration', {error: e.message})
        
    }
    
})

// АВТОРИЗАЦИЯ
app.get('/login', (req, res) => {
    res.render('login', {error: null})
})

app.post('/login', async (req, res) => {
    try {
        const {username, password} = req.body
        const user = await Users.findOne({ where: { username: username } })

        if(!user) {
            return res.render('login', {error: 'Неверное имя пользователя или пароль'})
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)

        const token = JWT.sign({id: user.id}, SECRET_KEY, {expiresIn: '1h'})

        res.cookie('token', token, { httpOnly: true })

        if (!isPasswordValid)
            return res.render('login', {error: 'Неверное имя пользователя или пароль'})

        res.redirect('/')
    } catch (e) {
        res.render('login', { error: 'Ошибка сервера' + e.message})
    }
})

// ВЫХОД ИЗ АККАУНТА
app.get('/logout', (req, res) => {
    res.clearCookie('token')
    res.redirect('/login')
})

// MIDLEWARE
function checkAuth(req, res, next) {
    const token = req.cookies.token
    console.log(token);
    if(!token)
        return res.redirect('/login')
    try {
        const decoded = JWT.verify(token, SECRET_KEY)
        req.userId = decoded.id
        next()
    } catch (error) {
        res.redirect('/login')
    }
}

// Главная страница
app.get('/', checkAuth, async (req, res) => {
    const user = await Users.findByPk(req.userId)
    res.render('index', {user: user})
})



db.sync().then( () => {
    app.listen(3000, console.log('Сервер запущен по ссылке: http://localhost:3000'))
})