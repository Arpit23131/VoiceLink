export default function Card({ children }) {

    return (

        <div

            className="
                bg-zinc-900
                p-8
                rounded-2xl
                shadow-xl
                w-full
                max-w-md
            "

        >

            {children}

        </div>

    );

}