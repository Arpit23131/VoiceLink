export default function Input(props) {

    return (

        <input

            {...props}

            className="
                w-full
                px-4
                py-3
                rounded-xl
                bg-zinc-800
                text-white
                outline-none
                border
                border-zinc-700
                focus:border-indigo-500
            "

        />

    );

}