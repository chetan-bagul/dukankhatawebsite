// Display the shop brand consistently across navigation surfaces.

import logo from "../../assets/logos/logo-header-light.svg";

const Logo = () => {
  return (
    <div className="inline-flex flex-col">
      <img src={logo} alt="DukaanKhata" className="w-44 sm:w-52" />
    </div>
  );
};

export default Logo;
