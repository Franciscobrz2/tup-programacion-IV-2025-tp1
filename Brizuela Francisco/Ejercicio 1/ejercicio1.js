import express from "express";

// Realizar una API con ExpressJS que permita calcular perímetros y superficies de rectángulos. 
// Guardar los cálculos en un arreglo interno. En el momento de consultar por los cálculos indicar también 
// si se trata de un rectángulo o cuadrado, no guardar este dato en el arreglo interno.

const app = express();
const port = 3000
const ruta = "/api/calculos"

app.use(express.json());

const calculos = [];

app.get("/", (_, res) => {
    res.send("Ejercicio 1")
});

const mapeoFigura = () => {
    return calculos ? calculos.map((cal) => {
        let figura
        cal.altura === cal.base ? 
        figura = {...cal, figuraGeometrica: "Cuadrado"} : 
        figura = {... cal, figuraGeometrica: "Rectangulo"}
        return figura
    }) : []
}

const verificarCampos = (campos) => {
    return !(campos["base"] && campos["altura"])
}

app.get(ruta, (_, res) => {

    if(calculos.length > 0){
        res.json({
            success: true, 
            data: mapeoFigura()
        })
    }else{
        res.status(400).json({
            success: false, 
            message: "No existen datos aún"
        })

    }

})


app.get(`${ruta}/:id`, (req,res) => {
    if(calculos.length === 0){
        return res.status(200).json({
            success: true,
            message: "No existen datos aún"
        })
    }
    const id = Number(req.params.id)

    if (id <= 0 || !Number.isInteger(id) || isNaN(id)) {
    return res.status(400).json({
        success: false, 
        message:"Parametro invalido"
    })
    }

    const calculoIndex = mapeoFigura().find((p) => p.id === id)
    
    if(!calculoIndex){
    return res.status(404).json({
        success: false, 
        message:"Calculo no encontrado"
    })

    }
    res.json({success: true, data: calculoIndex})
   
})

let nextId = 1

app.post(`${ruta}/:id`, (req,res) => {
    const noCumpleCampos = verificarCampos(req.body)
    if (noCumpleCampos){
        return res.status(400).json({
            success: false,
            message: "No cumple con los campos que se requieren para almacenar"
        })
    }
    const baseLimpia = Number(req.body.base)
    const alturaLimpia = Number(req.body.altura)

    if(isNaN(baseLimpia) || isNaN(alturaLimpia)){
        return res.status(400).json({
            success: false, 
            message: "Solo se permiten numeros enteros o decimales positivos"
        })
    }
    if(baseLimpia < 0 || alturaLimpia < 0){
        return res.status(400).json({
            success: false, 
            message: `No se pueden ingresar valores negativos (${baseLimpia<0? baseLimpia: alturaLimpia })`
        })
    }
    
    let perimetro = 0
    let superficie = alturaLimpia * baseLimpia
    if(alturaLimpia === baseLimpia){
        perimetro = alturaLimpia * 4
    }else{
        perimetro = (alturaLimpia + baseLimpia) * 2
    }


    const nuevoCalculo = {
        id: nextId++,
        altura: alturaLimpia,
        base: baseLimpia,
        perimetro,
        superficie,
    }
    calculos.push(nuevoCalculo)
    

    res.status(201).json({success: true, data: nuevoCalculo})

})



app.delete(`${ruta}/:id`, (req, res) => {
    if(calculos.length === 0){
        return res.status(200).json({
            success: true,
            message: "No existen datos aún"
        })
    }
    const id = Number(req.params.id)

    if (id <= 0 || !Number.isInteger(id) || isNaN(id)) {
        return res.status(400).json({
            success: false, 
            message:"Parametro invalido"
        })
    }
    if(id > calculos.length){
        return res.status(404).json({
            success: false,
            message: "Calculo no encontrado"
        })
    }

    const calculoIndex = calculos
    .map((ca, index )=> ca.id === id? index : false)
    .filter( indexCalculo => indexCalculo !== false)
    if(calculoIndex.length === 0){
        return res.status(404).json({
            success: false,
            message: "Calculo no encontrado"
        })
    }
    const calculoEliminado = calculos.splice(calculoIndex, 1)
    
    res.status(200).json({
        success: true,
        data: calculoEliminado
    })
    
})

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `404 Not Found. Recurso (${req.hostname}${req.path})no encontrado`
    })
})

app.listen(port, () => {
    console.log(`La aplicación esta funcionando en ${port}`);
});

