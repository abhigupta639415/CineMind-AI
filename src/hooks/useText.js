import { useSelector } from "react-redux";
import Language from "../utility/Language";

/** The words for the chosen language. */
const useText = () => {
  const lang = useSelector((state) => state.config?.lang);
  return Language[lang] || Language.en;
};

export default useText;
