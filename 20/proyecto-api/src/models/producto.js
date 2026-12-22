import mongoose from "mongoose"

const productSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: [true, "El nombre es obligatorio"],
        trim: true,
        minLength: [2, "El nombre necesita al menos 2 caracteres"]
    },

    precio: {
        type: Number,
        required: [true, "El precio es obligatorio"],
        min: [0, "El precio no puede ser negativo"]
    },

    categoria: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Categoria"
    }
}, { timestamps: true })

export default mongoose.model("Producto", productSchema)