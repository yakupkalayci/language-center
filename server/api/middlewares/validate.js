const validate = (schema) => {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            // Diğer uçlarla aynı hata zarfı; alan bazlı ayrıntılar "errors" altında.
            return res.status(400).json({
                status: 'error',
                code: 400,
                error: {
                    title: 'Hatalı istek',
                    description: 'Lütfen form alanlarını kontrol edin.',
                },
                errors: result.error.flatten(),
            });
        }

        req.body = result.data;
        next();
    };
};

module.exports = {
    validate
};