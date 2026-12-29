const nodemailer = require("nodemailer");

let transporter;

const getEmailTransporter = async () => {
  if (!transporter) {
    const testAccount = await nodemailer.createTestAccount();

    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });

    console.log("Ethereal Email configured");
  }

  return transporter;
};

const sendEmail = async ({ to, subject, html }) => {
  const mailer = await getEmailTransporter();

  const info = await mailer.sendMail({
    from: '"SmartCart AI" <no-reply@smartcart.ai>',
    to,
    subject,
    html
  });
  console.log("it entered");
  console.log("Email sent:", info.messageId);
  console.log("Preview URL:", nodemailer.getTestMessageUrl(info));

  return info;
};

module.exports = { sendEmail };