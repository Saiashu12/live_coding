async function tasks(task,limit,retries){
    const result=new Array(task.length);
    let ind=0;
    let c=0;
    return new Promise((res,rej)=>{
        const runNext=async()=>{
            if(ind>=task.length && c===0){
                return res(result);
            }
            while (c<limit && ind<task.length){
                const i=ind++;
                c++;
                (async function retry(attempts=0) {
                    try{
                        const resu=await task[i]();
                        result[i]=resu;
                    }
                    catch(err){
                        if(attempts<retries){
                            return retry(attempts+1);
                        }
                        else{
                            return reject(err);
                        }
                    }
                    finally{
                        c--;
                        runNext();
                    }
                })();
            }
        };
        runNext();
    })
}

function create(id,s=true,delay=500){
    return()=>new Promise((res,rej)=>{
        setTimeout(()=>{
            if(s){
                res(`Task ${id} completed`);
            }
            else{
                rej(`Task ${id} failed`);
            }
        },delay);
    });
}
const tasksStatic=[
    create(1,true,400),
    create(2,false,300)
];

tasks(tasksStatic,2,2).then(result=>{
    console.log("Final results:",result);
}).catch(err=>{
    console.error("Process ended",err);
})
