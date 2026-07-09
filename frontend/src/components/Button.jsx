export default function Button({ children, ...props }) {

    return (

        <button
            {...props}
            className="
                w-full
                bg-indigo-600
                hover:bg-indigo-700
                transition
                text-white
                py-3
                rounded-xl
                font-semibold
            "
        >

            {children}

        </button>

    );

}