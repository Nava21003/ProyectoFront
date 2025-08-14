// server.js

// Importamos los módulos necesarios
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const port = 5000;

app.use(cors());
app.use(bodyParser.json());

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'angelnava4avst@gmail.com', // <-- Reemplaza con tu correo de Gmail
        pass: 'Nava21003*' // <-- Reemplaza con tu contraseña o contraseña de aplicación
    }
});


app.post('/api/email', async (req, res) => {
    try {
        const { to, subject, body } = req.body;

        if (!to || !subject || !body) {
            return res.status(400).json({ error: 'Faltan parámetros requeridos: to, subject, body' });
        }

        // Definimos las opciones del correo electrónico
        const mailOptions = {
            from: 'angelnava4avst@gmail.com', // <-- El remitente debe ser tu correo de Gmail
            to: to,
            subject: subject,
            html: body // Usamos 'html' para que el cuerpo del correo se muestre formateado
        };

        // Enviamos el correo
        await transporter.sendMail(mailOptions);

        console.log(`Correo enviado a ${to} con el asunto: ${subject}`);
        res.status(200).json({ message: 'Correo enviado con éxito' });
    } catch (error) {
        console.error('Error al enviar el correo:', error);
        res.status(500).json({ error: 'Error interno del servidor al enviar el correo' });
    }
});

// Iniciamos el servidor
app.listen(port, () => {
    console.log(`Servidor de API de correo escuchando en http://localhost:${port}`);
});
