import { RefObject, useEffect } from 'react';

const useOutsideClick = (ref: RefObject<HTMLDivElement>, onOutsideClick: VoidFunction) => {
    useEffect(() => {
        const onClick = (e: Event) => {
            if (!ref.current?.contains(e.target as Node)) {
                onOutsideClick();
            }
        }

        window.addEventListener('click', onClick);

        return () => window.removeEventListener('click', onClick);
    }, [ref]);
}

export default useOutsideClick