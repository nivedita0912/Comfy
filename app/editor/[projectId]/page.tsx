"use client";
import { useParams } from "next/navigation";

export default function Editor() {
     const {projectId}  =  useParams();
    return (
    <div className="text-4xl text-white">
     Id is :{projectId}
    </div>
  );

}