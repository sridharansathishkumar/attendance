import { useEffect, useState } from "react";
import "./App.css";


function App() {


  const [students, setStudents] = useState([]);


  const API_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:3000";



  // Load data
  useEffect(() => {

    getStudents();

  }, []);





  // Get students + attendance
  const getStudents = async () => {


    try {


      const studentsRes =
      await fetch(
        `${API_URL}/students`
      );



      const studentsData =
      await studentsRes.json();



      const attendanceRes =
      await fetch(
        `${API_URL}/attendance`
      );



      const attendanceData =
      await attendanceRes.json();




      console.log(
        "Students:",
        studentsData
      );


      console.log(
        "Attendance:",
        attendanceData
      );





      const attendanceMap = {};



      attendanceData.forEach(record => {


        const studentId =

        record.studentId?._id ||

        record.studentId;



        attendanceMap[studentId] =

        record.status;



      });







      const updatedStudents =

      studentsData.map(student => ({


        ...student,


        attendance:

        attendanceMap[student._id] || ""



      }));




      setStudents(updatedStudents);



    }

    catch(error){


      console.log(
        "Fetch Error:",
        error
      );


    }


  };








  // Save attendance
  const saveAttendance = async (
    studentId,
    status
  ) => {



    try {


      const response =

      await fetch(

        `${API_URL}/attendance`,

        {


          method:"POST",


          headers:{


            "Content-Type":
            "application/json"


          },


          body:JSON.stringify({


            studentId,


            status,



            date:

            new Date()

            .toISOString()

            .split("T")[0]


          })


        }


      );



      const data =
      await response.json();



      console.log(
        "Saved:",
        data
      );



    }

    catch(error){


      console.log(
        "Save Error:",
        error
      );


    }


  };










  // Update UI
  const markAttendance = (
    id,
    status
  ) => {



    setStudents(prev =>


      prev.map(student =>


        student._id === id

        ?

        {


          ...student,


          attendance:status


        }


        :


        student


      )


    );


  };









  // Reset attendance
  const resetAttendance = async () => {


    try {



      const response =

      await fetch(

        `${API_URL}/attendance/today`,

        {


          method:"DELETE"


        }


      );



      if(!response.ok){


        throw new Error(
          "Reset failed"
        );


      }




      setStudents(prev =>


        prev.map(student => ({


          ...student,


          attendance:""


        }))


      );



      console.log(
        "Attendance Reset"
      );



    }

    catch(error){


      console.log(
        "Reset Error:",
        error
      );


    }


  };









  const presentCount =

  students.filter(

    student =>

    student.attendance === "P"


  ).length;






  const absentCount =

  students.filter(

    student =>

    student.attendance === "A"


  ).length;











return (


<div className="container">



<h1>
Attendance Management System
</h1>





<div className="summary">


<h3>
Total Present : {presentCount}
</h3>



<h3>
Total Absent : {absentCount}
</h3>




<button

onClick={resetAttendance}

>

Reset All

</button>



</div>









<table>


<thead>


<tr>


<th>
Roll No
</th>


<th>
Name
</th>


<th>
Actions
</th>


<th>
Status
</th>


</tr>


</thead>





<tbody>


{

students.length === 0 ?



<tr>


<td

colSpan="4"

style={{

textAlign:"center"

}}

>


No Students Found


</td>


</tr>





:



students.map(student => (


<tr

key={student._id}

>


<td>

{student.rollNo}

</td>





<td>

{student.name}

</td>





<td>


<button


onClick={async()=>{


markAttendance(
student._id,
"P"
);


await saveAttendance(

student._id,

"P"

);


getStudents();


}}


>


P


</button>





<button


onClick={async()=>{


markAttendance(
student._id,
"A"
);


await saveAttendance(

student._id,

"A"

);


getStudents();


}}



>


A


</button>



</td>







<td>


{

student.attendance || "-"

}


</td>






</tr>


))


}



</tbody>



</table>






</div>


);


}


export default App;