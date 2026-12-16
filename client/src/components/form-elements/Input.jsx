import { useState } from "react";
import { Input as ChakraInput, InputGroup, InputRightElement, IconButton } from "@chakra-ui/react";
import Icon from "../common/Icon";

function Input(props) {
  const { name, placeholder, register, validationSchema, type, errors, min, customStyles, value, onChange } = props;

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const registration = register?.(name, validationSchema);
  const isPassword = type === "password";

  return (
    <InputGroup>
      <ChakraInput
        {...registration}
        id={name}
        placeholder={placeholder}
        type={isPassword && isPasswordVisible ? "text" : type}
        isInvalid={Boolean(errors?.[name])}
        _autofill={{ boxShadow: "0 0 0px 1000px #ffffff inset" }}
        min={min}
        value={value}
        pr={isPassword ? 12 : undefined}
        onChange={(e) => {
          registration?.onChange(e);
          onChange?.(e);
        }}
        {...customStyles}
      />
      {isPassword && (
        <InputRightElement h="48px" w="48px">
          <IconButton
            size="sm"
            variant="ghost"
            aria-label={isPasswordVisible ? "Şifreyi gizle" : "Şifreyi göster"}
            icon={<Icon size={16} icon={isPasswordVisible ? "eye-closed" : "eye"} />}
            onClick={() => setIsPasswordVisible((prev) => !prev)}
          />
        </InputRightElement>
      )}
    </InputGroup>
  );
}

export default Input;
