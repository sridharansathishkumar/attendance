import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";


dotenv.config();


const app = express();


app.use(cors());
app.use(express.json());




// ================= MONGODB CONNECTION =================


mongoose
.connect(process.env.MONGO_URI)
.then(()=>{

    console.log(
        "MongoDB Connected Successfully!"
    );

})
.catch((error)=>{

    console.log(
        "MongoDB Error:",
        error
    );

});







// ================= STUDENT SCHEMA =================


const studentSchema = new mongoose.Schema({

    rollNo:{
        type:String,
        required:true
    },


    name:{
        type:String,
        required:true
    }

});



const Student =
mongoose.model(
    "Student",
    studentSchema
);









// ================= ATTENDANCE SCHEMA =================


const attendanceSchema = new mongoose.Schema({


    studentId:{

        type:mongoose.Schema.Types.ObjectId,

        ref:"Student",

        required:true

    },


    date:{

        type:String,

        required:true

    },


    status:{

        type:String,

        enum:["P","A"],

        required:true

    }



});



const Attendance =
mongoose.model(
    "Attendance",
    attendanceSchema
);







const PORT = 3000;









// ================= HOME ROUTE =================


app.get("/",(req,res)=>{


    res.send(
        "Server Running Successfully"
    );


});









// ================= GET STUDENTS =================



app.get("/students",async(req,res)=>{


    try{


        const students =

        await Student
        .find()
        .sort({
            rollNo:1
        });



        res.json(students);



    }

    catch(error){


        res.status(500).json({

            error:error.message

        });


    }


});









// ================= ADD STUDENT =================



app.post("/students",async(req,res)=>{


    try{


        const student =

        await Student.create({


            rollNo:req.body.rollNo,


            name:req.body.name


        });



        res.status(201)
        .json(student);



    }

    catch(error){


        res.status(500).json({

            error:error.message

        });


    }


});












// ================= SAVE ATTENDANCE =================


app.post("/attendance",async(req,res)=>{


    try{


        const {

            studentId,

            date,

            status


        } = req.body;






        const attendance =

        await Attendance.findOneAndUpdate(


            {


                studentId,

                date


            },


            {


                studentId,

                date,

                status


            },


            {


                new:true,

                upsert:true


            }


        );




        res.json(attendance);



    }

    catch(error){


        res.status(500).json({

            error:error.message

        });


    }


});











// ================= GET ATTENDANCE =================


app.get("/attendance",async(req,res)=>{


    try{


        const attendance =

        await Attendance
        .find()
        .populate("studentId");



        res.json(attendance);



    }

    catch(error){


        res.status(500).json({

            error:error.message

        });


    }


});









// ================= RESET ATTENDANCE =================


app.delete("/attendance/today",async(req,res)=>{


    try{


        await Attendance.deleteMany({});



        res.json({

            message:
            "Attendance reset successfully"

        });



    }

    catch(error){


        res.status(500).json({

            error:error.message

        });


    }


});









// ================= START SERVER =================


app.listen(PORT,()=>{


    console.log(
        `Server running on port ${PORT}`
    );


});
