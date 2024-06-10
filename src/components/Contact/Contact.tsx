import Image from 'next/image';
import styles from './contact.module.scss';

const Contact = () => {
    return (
        <div className={styles.contact}>
            <div className={styles.contact__left}>
                <input
                    type='text'
                    placeholder='Name, surname'
                    className={styles.input}
                />

                <input
                    type='email'
                    placeholder='Email address'
                    className={styles.input}
                />

                <select className={styles.input}>
                    <option>bug</option>
                    <option>information</option>
                    <option>question</option>
                    <option>other</option>
                </select>

                <textarea
                    placeholder='Enter your message here'
                    className={styles.input}
                    rows={3}
                    style={{
                        width: '100%',
                        resize: 'none'
                    }}
                />

                <label
                    style={{
                        cursor: 'pointer'
                    }}
                >
                    <input
                        type='checkbox'
                        className={styles.input}
                        style={{
                            width: 'fit-content',
                            marginRight: 10
                        }}
                    />

                    <span>Terms & conditions</span>
                </label>

                <button className={styles.button}>SEND</button>
            </div>

            <div className={styles.contact__right}>
                <p>
                    <strong>Mateusz Kasprzak</strong>
                    <br />
                    <span>software developer</span>
                </p>

                <p>
                    <span>office: ul. Marii Konopnickiej 28, 12-345 Kraków.</span>
                </p>

                <p>
                    <strong>phone: </strong>
                    <span>123 456 789</span>

                    <br />

                    <strong>email: </strong>
                    <span>guessthesong@email.com</span>
                </p>

                <strong>Payment details:</strong>

                <p>
                    <span>Account number: </span>
                    <span>PL73109024029756824285994596</span>

                    <br />

                    <span>Company name: </span>
                    <span>Guess The Song Corporation</span>
                </p>

                <div className={styles.socials}>
                    <Image
                        src='https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Instagram_logo_2016.svg/2048px-Instagram_logo_2016.svg.png'
                        alt='ig'
                        width={35}
                        height={35}
                    />

                    <Image
                        src='https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Facebook_logo_%28square%29.png/480px-Facebook_logo_%28square%29.png'
                        alt='ig'
                        width={35}
                        height={35}
                    />

                    <Image
                        src='https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Mail_%28iOS%29.svg/2048px-Mail_%28iOS%29.svg.png'
                        alt='ig'
                        width={35}
                        height={35}
                    />
                </div>
            </div>
        </div>
    )
}

export default Contact