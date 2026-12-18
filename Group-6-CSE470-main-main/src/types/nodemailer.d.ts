// Minimal typing for the part of nodemailer we use (the package ships no types).
declare module 'nodemailer' {
  interface Transporter {
    sendMail(message: { from: string; to: string; subject: string; text: string }): Promise<unknown>;
  }
  function createTransport(options: Record<string, unknown>): Transporter;
  const nodemailer: { createTransport: typeof createTransport };
  export default nodemailer;
}
