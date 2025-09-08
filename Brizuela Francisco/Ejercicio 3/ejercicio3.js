import express, { text } from "express"


// Desarrollar una API con ExpressJS de un listado de tareas completadas o por completar. 
// Guardar el nombre de la tarea y si fue completada o no en un arreglo interno. Verificar en la API 
// al momento de crear que no se repitan tareas con el mismo nombre. Agregar un filtro que devuelva 
// tareas completadas o sin completar

const app = express();
const port = 3000
const ruta = "/api/tareas"

app.use(express.json());


const tareas = [];

app.get("/", (_, res) => {
    res.send("Ejercicio 3")
});




//
const verificarCampos = (campos) => {
    return !("tarea" in campos && "completada" in campos);
}
const convertirAbooleano = (value) =>{
    return [value].filter( v => v ).length > 1 ? true : false
}
const valoresBoolean = {
    true: true,
    si: true,
    false: false,
    no: false,
    null: null,
    undefined: false,
    NaN: NaN,
    completada: true,
    noCompletada: false
}
const valoresCadenas = {
    si: true,
    completada: true,
    hecha: true,
    terminada: true,
    cumplida: true,
    finalizada: true,

    no: false,
    falta: false,
    nocompletada: false,
    nosefinalizo: false,
    nosetermino: false
}
app.get(ruta, (req, res) => {

    if(tareas.length === 0){
        return res.status(200).json({
            success: true,
            message: "No existen tareas aún"
        })
    }

    const {completada} = req.query

    const noEsBinario = !["1","0"].includes(completada) 


    if( typeof valoresBoolean[completada] === "undefined" && noEsBinario  && completada !== undefined){
        return res.status(400).json({
            success: false,
            message: 'Error al mandar parametro: Se debe filtrar por "si", "true", "1", "no", "false", "0", "NaN", "null"'
        })
    }
    if(completada){
        return res.json({
            success: true,
            data: tareas.filter( t => t.completada === (completada == 1 ? 
                true : convertirAbooleano(valoresBoolean[completada])
            )) // se pregunta si es igual a 1 porque no esta definida en valoresBoolean, 1 ni 0
                // en el caso de ser 0 es undefined entonces convertirAbooleano lo hace false
        })
    }
    res.json({
        success: true, 
        data: tareas
    })
    

})


app.get(`${ruta}/:id`, (req,res) => {
    if(tareas.length === 0){
        return res.status(200).json({
            success: true,
            message: "No existen tareas aún"
        })
    }

    const id = Number(req.params.id)

    if (id <= 0 || !Number.isInteger(id) || isNaN(id)) {
        return res.status(400).json({
            success: false, 
            message:"Parametro invalido"
        })
    }

    const TareaId = tareas.find((alumId) => alumId.id === id)
    
    if(!TareaId){
        return res.status(404).json({
            success: false, 
            message:"Tarea no encontrada"
        })

    }
    res.json({success: true, data: TareaId})
    
})

let nextId = tareas.length + 1

app.post(ruta, (req,res) => {
    console.log(req.body)

    const noCumpleCampos = verificarCampos(req.body)
    if (noCumpleCampos){
        return res.status(400).json({
            success: false,
            message: "No cumple con los campos que se requieren para almacenar"
        })
    }
    const tarea = typeof req.body.tarea === "string" ? 
    req.body.tarea.trim().replaceAll("  ","") : false;
    let { completada} = req.body;
    
    //hacer la tarea a boleano en el caso de que sea 
    //si,true, 1-> true
    //no,false,0,null -> false

    if(typeof completada === "string" ){
        const completadaLimpia = completada.trim().replaceAll(" ","").toLowerCase()
        completada = typeof valoresCadenas[completadaLimpia] === "undefined"? 
        "bandera": valoresCadenas[completadaLimpia]
    }else if(typeof completada === "number"){
        completada = completada === 1 ? 
        true : completada === 0? false : "bandera" 
    }else{
        completada = convertirAbooleano(completada) 
    }

    if( completada == "bandera" ){
        return res.status(400).json({
            success: false, 
            message: `Error: como cadena solo se aceptan las palbras que se muestran en valores y como numeros 1 o 0.`,
            valores: valoresCadenas,
        })
    }

   
    if(typeof completada !== "boolean" &&  typeof completada !== "string"){
        return res.status(400).json({
            success: false, 
            message: 'Error: datos invalidos solo se aceptan; "si", "numeros que no sean 0" "true", "no", "false", "0", "null".'
        })
    }
    if( typeof tarea !== "string" || tarea.trim() === "" || tarea.trim().length > 20 ){
        return res.status(400).json({
            success: false, 
            message: "Error: datos invalidos al crear tarea"
        })
    }
    
    const seRepiteTarea = tareas.find( t => t.tarea.toLocaleLowerCase() == tarea.toLocaleLowerCase() )
    if(seRepiteTarea){
        return res.status(409).json({
            success: false,
            message: `Ya existe un tarea con el nombre -> ${seRepiteTarea.tarea}`
        })
    }

    const nuevaTarea = {
        id: nextId++,
        tarea,
        completada,
    }
    tareas.push(nuevaTarea)
    res.status(201).json({success: true, data: nuevaTarea})

})

app.put(`${ruta}/:id`, (req,res) => {
    if(tareas.length === 0){
        return res.status(200).json({
            success: true,
            message: "No existen tareas aún"
        })
    }
    const noCumpleCampos = verificarCampos(req.body)
    if (noCumpleCampos){
        return res.status(400).json({
            success: false,
            message: "No cumple con los campos que se requieren para almacenar"
        })
    }

    const tarea = typeof req.body.tarea === "string" ? 
    req.body.tarea.trim().replaceAll("  ","") : false;
    let { completada} = req.body;
    const id = Number(req.params.id)

    if (id <= 0 || !Number.isInteger(id) || isNaN(id)) {
        return res.status(400).json({
            success: false, 
            message:"Parametro invalido"
        })
    }

    if(typeof completada === "string" ){
        const completadaLimpia = completada.trim().replaceAll(" ","").toLowerCase()
        completada = typeof valoresCadenas[completadaLimpia] === "undefined"? 
        "bandera": valoresCadenas[completadaLimpia]
    }else if(typeof completada === "number"){
        completada = completada === 1 ? 
        true : completada === 0? false : "bandera" 
    }else{
        completada = convertirAbooleano(completada) 
    }

    if( completada == "bandera" ){
        return res.status(400).json({
            success: false, 
            message: 'Error: como cadena solo se aceptan  si o no.'
        })
    }

    if( typeof completada !== "boolean" &&  typeof completada !== "string"){
        return res.status(400).json({
            success: false, 
            message: 'Error: datos invalidos solo se aceptan; "si", "numeros que no sean 0" "true", "no", "false", "0", "null".'
        })
    }

    if( typeof tarea !== "string" || tarea.trim() === "" || tarea.trim().length > 20 ){
        return res.status(400).json({
            success: false, 
            message: "Error: datos invalidos al crear tarea"
        })
    }

    const esLaMisma = tareas
    .find(misTa => 
        misTa.tarea.toLocaleLowerCase() === tarea.toLocaleLowerCase() 
        && 
        misTa.completada === valoresCadenas[completada]
    )

    if(esLaMisma){
        return res.status(409).json({
            success: false,
            message: "Ya existe una tarea con las mismas caracteristicas"
        })
    }

    const tareaModificada = {
        id,
        tarea,
        completada
    }
    const tareaIndex = tareas.findIndex( tareaId => tareaId.id === id)
    if( tareaIndex < 0){
        return res.status(404).json({
            success: false,
            message: "Tarea no encontrada"
        })
    }

    tareas.splice(tareaIndex, 1, tareaModificada)

    res.status(201).json({
        success: true,
        message: "Tarea modificada con exito",
        data: tareaModificada
    })

   
})


app.delete(`${ruta}/:id`, (req, res) => {
    if(tareas.length === 0){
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
    
    const tareaIndex = tareas.findIndex( tareaId => tareaId.id === id)

    if(tareaIndex < 0){
        return res.status(404).json({
            success: false,
            message: "Tarea no encontrada"
        })
    }

    const tareaEliminada = tareas.splice(tareaIndex, 1)

    res.status(200).json({
        success: true,
        message: "Tarea eliminada con exito",
        data: tareaEliminada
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

