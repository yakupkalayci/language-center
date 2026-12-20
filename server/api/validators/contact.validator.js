const { z } = require("zod");

const contactSchema = z.object({
    name: z.string().min(2).max(80),
    email: z.string().email(),
    // DB kolonu zorunlu: gönderilmezse boş metin yazılır.
    subject: z.string().max(150).optional().default(""),
    message: z.string().trim().min(1).max(3000),
});

module.exports = {
    contactSchema
}