export default function ApplicationLogo(props) {
    return (
        <img
            {...props}
             src="/images/rb-logo.png" // path to your logo in the public folder
            alt="Rammis Brand Logo"
            className="h-8 w-auto" // adjust size as needed
        />

    );
}
