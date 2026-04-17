import express from "express";
import cors from "cors";
import { MercadoPagoConfig, Preference } from "mercadopago";

const app = express();

app.use(cors());
app.use(express.json());

// 🔐 Validación de token
if (!process.env.MP_ACCESS_TOKEN) {
  console.error("❌ Falta MP_ACCESS_TOKEN en variables de entorno");
}

// ⚙️ Configuración SDK NUEVO
const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN
});

// 💳 Instancia de preferencia
const preference = new Preference(client);

// 💳 Crear preferencia de pago
app.post("/crear-preferencia", async (req, res) => {
  try {
    const items = Array.isArray(req.body) ? req.body : [];

    if (items.length === 0) {
      return res.status(400).json({ error: "Carrito vacío o inválido" });
    }

    const result = await preference.create({
      body: {
        items: items.map(p => ({
          title: p.title,
          unit_price: Number(p.unit_price),
          quantity: Number(p.quantity) || 1,
          currency_id: "MXN"
        }))
      }
    });

    if (!result?.init_point) {
      return res.status(500).json({
        error: "No se pudo generar init_point"
      });
    }

    res.json({
      init_point: result.init_point
    });

  } catch (error) {
    console.error("❌ ERROR REAL:", error);

    res.status(500).json({
      error: "Error creando pago",
      detalle: error.message,
      tipo: error.name
    });
  }
});

// 🚀 Puerto dinámico (Render)
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});