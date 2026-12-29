
const nodemailer = require('nodemailer');

const sendEmail = async (to, subject, message) => {

    // Create transporter
    const transporter = nodemailer.createTransport({
        service: 'gmail',

        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    // Email details
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: to,
        subject: subject,
        text: message
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);

    console.log('Email sent:', info.messageId);

};

module.exports = sendEmail;
