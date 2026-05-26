"use client";

import { Button }
from "@/components/ui/button";

import { useAuth }
from "@/hooks/useContext";

import { useRouter }
from "next/navigation";

import { useEffect }
from "react";

export default function Dashboard() {

   const {
      userDetails,
      setUserDetails,
   } = useAuth();

   const router =
      useRouter();

   useEffect(() => {

      if (!userDetails) {

         router.push("/#Login");
      }

   }, [
      userDetails,
      router,
   ]);

   function handleOnClick() {

      setUserDetails(null);

      localStorage.removeItem(
         "userDetails"
      );

      router.push("/");
   }

   // OPTIONAL LOADING

   if (!userDetails) {

      return null;
   }

   return (

      <div>

         <Button
            onClick={handleOnClick}
            variant="destructive"
         >

            Logout

         </Button>

      </div>
   );
}