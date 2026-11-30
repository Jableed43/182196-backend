export const registrar = (req, res, next) => {
    const hora = new Date().toLocaleTimeString("es-AR")
    console.log(`${hora} ${req.method} ${req.originalUrl}` )
    next()
}