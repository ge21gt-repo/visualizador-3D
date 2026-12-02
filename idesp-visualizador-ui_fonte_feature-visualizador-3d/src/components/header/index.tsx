import { useState } from "react";
import "./header.css";

import logo from "../../assets/_logo.png";
// import twitterIcon from "../../assets/twitter.svg";
// import facebookIcon from "../../assets/facebook.svg";
// import linkedinIcon from "../../assets/linkedin.svg";
// import instagramIcon from "../../assets/instagram.svg";
import { DoLogin } from "../../pages/manager/do-login";
import { useKc } from "../../service/auth/useKc";
import { BASE_PATH } from "../../constants/base-path";

export const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { hasResourceRole } = useKc();

  const toggleMenu = () => setMenuOpen(!menuOpen);

  return (
    <header className="gradient header-responsive h-auto w-full overflow-hidden py-2">
      <div className="container mx-auto gap-3 flex items-center w-[90%] justify-between px-2 py-2 md:px-0">
        <a href="/">
          <img className="w-16" width={100} height={50} src={logo} alt="Logo" />
        </a>
        <nav>
          <ul className="menu mx-12 hidden md:hidden md:items-center md:space-x-6">
            <li>
              <a href="/">Home</a>
            </li>
            <li>
              <a href={`${BASE_PATH}/contextos`} target="_blank">
                Mapas
              </a>
            </li>
            <li>
              <a
                href={`${import.meta.env.VITE_IDESP_URL}geonetwork/srv/por/catalog.search#/home`}
                target="_blank"
              >
                Catálogo
              </a>
            </li>
            <li>
              <a href="/sobre">Sobre</a>
            </li>
            <li>
              <a href="/fale-conosco">Fale conosco</a>
            </li>
          </ul>
        </nav>
        <div className="m-2 md:hidden">
          <button onClick={toggleMenu}>
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {menuOpen ? (
                <path d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
        <nav
          className={`menu-mobile gradient absolute left-0 top-0 z-50 h-screen w-full transform ${menuOpen ? "translate-x-0" : "-translate-x-full"} transition-transform duration-300 ease-in-out md:relative md:flex md:h-auto md:translate-x-0 md:items-center md:justify-between md:bg-transparent`}
        >
          <div className="flex h-full flex-col items-center justify-start">
            <div className="flex w-full items-center justify-between px-4 py-4  md:hidden">
              <a href="/" onClick={toggleMenu}>
                <img
                  className="w-16"
                  width={100}
                  height={50}
                  src={logo}
                  alt="Logo"
                />
              </a>
              <button onClick={toggleMenu} className="text-2xl">
                &times;
              </button>
            </div>
            <ul
              className="flex flex-col items-center justify-center space-y-6 px-6 py-4 md:flex-row md:space-x-6 md:space-y-0"
              style={{ paddingBottom: 0 }}
            >
              <li onClick={toggleMenu}>
                <a href="/">Home</a>
              </li>

              <li onClick={toggleMenu}>
                <a
                  href={`${import.meta.env.VITE_IDESP_URL}geonetwork/srv/por/catalog.search#/home`}
                  target="_blank"
                >
                  Catálogo
                </a>
              </li>
              <li onClick={toggleMenu}>
                <a href={`${BASE_PATH}/contextos`}>
                  Mapas
                </a>
              </li>
              {(hasResourceRole("I_CONTAS_GERENCIAR_USUARIOS") ||
                hasResourceRole("I_CONTAS_GERENCIAR_GRUPOS")) && (
                <li onClick={toggleMenu}>
                  <a href={`${BASE_PATH}/management`}>
                    Contas
                  </a>
                </li>
              )}
              <li onClick={toggleMenu}>
                <a href="/sobre">Sobre</a>
              </li>
              <li onClick={toggleMenu}>
                <a href="/fale-conosco">Fale Conosco</a>
              </li>
            </ul>
          </div>
        </nav>
        <DoLogin />
        {/* <div className="hidden items-center space-x-4 md:flex">
          <img src={linkedinIcon} alt="LinkedIn" />
          <img src={twitterIcon} alt="Twitter" />
          <img src={facebookIcon} alt="Facebook" />
          <img src={instagramIcon} alt="Instagram" />
        </div> */}
      </div>
    </header>
  );
};
