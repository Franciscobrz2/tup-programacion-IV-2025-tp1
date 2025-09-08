import express from "express";

const app = express();
const port = 3000

const ruta = "/api/alumnos"
app.use(express.json());

const alumnos = [];

const mapeoPromedio = () => {
    return alumnos.map((alum)=>{
        const promedio = Number((alum.notas
            .reduce((acc, nota) => Number(acc) + Number(nota),0)/3)
            .toFixed(2)
        )
        return {
            id: alum.id, 
            alumno: alum.alumno,
            notas: alum.notas,
            promedio,
            condicion: promedio < 6 ? 
            "Reprobado" : promedio < 8 ? 
            "Aprobado" : "Promocionado"
        }
    })

} 

const verificarCampos = (campos) => {
    return !(campos["alumno"] && campos["notas"])
}
app.get("/", (_, res) => {
    res.send("Ejercicio 2")
});

app.get(ruta, (_, res) => {

    if(alumnos.length > 0){

        res.json({
            success: true, 
            data: mapeoPromedio()
        })
    }else{
        res.status(500).json({
            success: false, 
            message: "No existen datos aún"
        })

    }

})


app.get(`${ruta}/:id`, (req,res) => {
    if(alumnos.length === 0){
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

    const alumnoId = mapeoPromedio().find((alumId) => alumId.id === id)
    
    if(!alumnoId){
        return res.status(404).json({
            success: false, 
            message:"Alumno no encontrado"
        })

    }
    res.json({success: true, data: alumnoId})
   
})

let nextId = 1

app.post(ruta, (req,res) => {
    const noCumpleCampos = verificarCampos(req.body)
    if (noCumpleCampos){
        return res.status(400).json({
            success: false,
            message: "No cumple con los campos que se requieren para almacenar"
        })
    }
    const alumno = typeof req.body.alumno === "string" ? 
    req.body.alumno.trim().replaceAll("  ","") :
    false;
    const {notas} = req.body

    const notasAnumber = notas.map(n => n <= 10 && n >= 0? Number(n) : true).filter( num => num !== true)
    
    if( notas.length !== 3 ){
        return res.status(400).json({
            success: false, 
            message: "Error: Las notas deben ser 3"
        })
    }

    if( typeof alumno !== "string" ){
        return res.status(400).json({
            success: false, 
            message: "Error: el nombre debe ser una cadena de caracteres"
        })
    }
    if(alumno.trim() === "" || alumno.trim().length > 20){
        return res.status(400).json({
            success: false, 
            message: "Error: el nombre del alumno no puede exceder los 20 caracteres o estar vacio"
        })
    }
    if(notasAnumber.length !== 3){
        return res.status(400).json({
            success: false, 
            message: `Las notas deben ser numeros y no se pueden ingresar notas que excedan la escala de 0 a 10`
        })
    }
    
    const seRepiteNombre = alumnos.find( alum => alum.alumno == alumno )
    if(seRepiteNombre){
        return res.status(409).json({
            success: false,
            message: `Ya existe un alumno con el nombre ${seRepiteNombre.alumno}`
        })
    }

    const nuevoAlumno = {
        id: nextId++,
        alumno,
        notas: notasAnumber
    }
    alumnos.push(nuevoAlumno)
    res.status(201).json({success: true, data: nuevoAlumno})

})

app.put(`${ruta}/:id`, (req,res) => {
    if(alumnos.length === 0){
        return res.status(200).json({
            success: true,
            message: "No existen datos aún"
        })
    }

    const noCumpleCampos = verificarCampos(req.body)
    if (noCumpleCampos){
        return res.status(400).json({
            success: false,
            message: "No cumple con los campos que se requieren para almacenar"
        })
    }
    const id = Number(req.params.id)
    
    if (id <= 0 || !Number.isInteger(id) || isNaN(id)) {
        return res.status(400).json({
            success: false, 
            message:"Parametro invalido"
        })
    }

    const alumno = typeof req.body.alumno === "string" ? 
    req.body.alumno.trim().replaceAll("  ","") :
    false;

    const {notas} = req.body
    const notasAnumber = notas.map(n => n <= 10 && n >= 0? Number(n) : true).filter( num => num !== true)
    
    if( notas.length !== 3 ){
        return res.status(400).json({
            success: false, 
            message: "Error: Las notas deben ser 3"
        })
    }

    if( typeof alumno !== "string" ){
        return res.status(400).json({
            success: false, 
            message: "Error: el nombre debe ser una cadena de caracteres"
        })
    }
    if(alumno.trim() === "" || alumno.trim().length > 20){
        return res.status(400).json({
            success: false, 
            message: "Error: el nombre del alumno no puede exceder los 20 caracteres o estar vacio"
        })
    }

    if(notasAnumber.length !== 3){
        return res.status(400).json({
            success: false, 
            message: `Las notas deben ser numeros y no se pueden ingresar notas que excedan la escala de 0 a 10`
        })
    }

    const esElMismo = alumnos
    .find(misAlm => misAlm.alumno.toLowerCase() === alumno.toLocaleLowerCase())

    if(esElMismo){
        return res.status(409).json({
            success: false,
            message: "El alumno a modificar no puede ser el mismo"
        })
    }

    const alumnoModificado = {
        id,
        alumno,
        notas: notasAnumber
    }
    const alumnoIndex = alumnos
    .map((alumInd, index )=> alumInd.id === id ? index : false )
    .filter( indexAlumno => indexAlumno !== false)
    
    if( alumnoIndex.length === 0){
        return res.status(404).json({
            success: false,
            message: "Alumno no encontrado"
        })
    }

    alumnos.splice(alumnoIndex, 1, alumnoModificado)

    res.status(201).json({
        success: true,
        message: "Alumno modificado con exito",
        data: alumnoModificado
    })

    
})


app.delete(`${ruta}/:id`, (req, res) => {
    if(alumnos.length === 0){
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
    
    const alumnoIndex = alumnos
    .map((alumInd, index )=> alumInd.id === id ? index : false )
    .filter( indexAlumno => indexAlumno !== false)

    if(alumnoIndex.length === 0){
        return res.status(400).json({
            success: false,
            message: "Alumno no encontrado"
        })
    }

    const alumnoEliminado = alumnos.splice(alumnoIndex, 1)

    res.status(200).json({
        success: true,
        message: "Alumno elimonado con exito",
        data: alumnoEliminado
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

