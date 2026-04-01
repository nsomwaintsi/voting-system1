import { Box, Button, TextField } from "@mui/material";
import { Input, FormControl, FormHelperText, InputLabel } from '@mui/material';
import { Formik } from "formik";
import * as yup from "yup";
import useMediaQuery from "@mui/material/useMediaQuery";
import Header from "../../newComponents/Header";
import Sidebar from "../global/Sidebar";
import Topbar from "../global/Topbar";
import { ColorModeContext, useMode } from "../../theme";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { ToastContainer, toast } from 'react-toastify';
import { useState } from "react";
import axios from "axios"
import { BASE_URL } from "../../../../helper";
import { useNavigate } from 'react-router-dom';


const AddCandidate = () => {
    const [theme, colorMode] = useMode();
    const isNonMobile = useMediaQuery("(min-width:600px)");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const CreationSuccess = () => toast.success("Candidate Created Successfully \n Click Anywhere to exit this screen", {
        // position: toast.POSITION.TOP_CENTER,
        className: "toast-message",
    });
    const CreationFailed = () => toast.error("Invalid Details \n Please Try Again!", {
        // position: toast.POSITION.TOP_CENTER,
        className: "toast-message",
    });


    const handleSubmit = async (values, { setSubmitting }) => {
        setLoading(true);

        const formDataToSend = new FormData();
        // Append text values
        formDataToSend.append('fullName', values.fullName);
        formDataToSend.append('age', values.age);
        formDataToSend.append('party', values.party);
        formDataToSend.append('bio', values.bio);

        // Append files only if they exist
        if (values.image) formDataToSend.append('image', values.image);
        if (values.symbol) formDataToSend.append('symbol', values.symbol);

        try {
            const response = await axios.post(`${BASE_URL}/createCandidate`, formDataToSend, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            if (response.data.success) {
                CreationSuccess();
                setTimeout(() => {
                    navigate('/Candidate');
                }, 200)
            }
            else {
                CreationFailed()
            }
        }
        catch (error) {
            CreationFailed();
            console.error(error);
        }
        finally {
            setSubmitting(false);
            setLoading(false);
        }
    };




    // const handleFormSubmit = (values) => {
    //     console.log(values);
    // };

    return (<ColorModeContext.Provider value={colorMode}>
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <div className="appNew">
                <Sidebar />
                <main className="content">
                    <Topbar />
                    <ToastContainer/>
                    <Box m="0px 20px">
                        <Header title="CREATE NEW CANDIDATE" subtitle="Create a New Candidate Profile" />
                        <br></br>

                        <Formik
                            initialValues={initialValues}
                            validationSchema={checkoutSchema}
                            onSubmit={handleSubmit}
                        >
                            {({
                                values,
                                errors,
                                touched,
                                handleBlur,
                                handleChange,
                                handleSubmit,
                                setFieldValue
                            }) => (
                                <form onSubmit={handleSubmit}>
                                    <Box
                                        display="grid"
                                        gap="20px"
                                        gridTemplateColumns="repeat(4, minmax(0, 1fr))"
                                        sx={{
                                            "& > div": { gridColumn: isNonMobile ? undefined : "span 4" },
                                        }}
                                    >
                                        <TextField
                                            fullWidth
                                            variant="filled"
                                            type="text"
                                            label="Candidate Name"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.fullName}
                                            name="fullName"
                                            error={!!touched.fullName && !!errors.fullName}
                                            helperText={touched.fullName && errors.fullName}
                                            sx={{ gridColumn: "span 4" }}
                                        />
                                        <TextField
                                            fullWidth
                                            variant="filled"
                                            type="text"
                                            label="Candidate Age"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.age}
                                            name="age"
                                            error={!!touched.age && !!errors.age}
                                            helperText={touched.age && errors.age}
                                            sx={{ gridColumn: "span 2" }}
                                        />
                                        <TextField
                                            fullWidth
                                            variant="filled"
                                            type="text"
                                            label="Candidate Party"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.party}
                                            name="party"
                                            error={!!touched.party && !!errors.party}
                                            helperText={touched.party && errors.party}
                                            sx={{ gridColumn: "span 2" }}
                                        />
                                        <TextField
                                            fullWidth
                                            variant="filled"
                                            type="text"
                                            label="Candidate Bio"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            value={values.bio}
                                            name="bio"
                                            error={!!touched.bio && !!errors.bio}
                                            helperText={touched.bio && errors.bio}
                                            sx={{ gridColumn: "span 4" }}
                                        />
                                        <Box sx={{ gridColumn: "span 2" }}>
                                            <InputLabel sx={{ mb: 1 }}>Candidate Image</InputLabel>
                                            <Input
                                                fullWidth
                                                type="file"
                                                name="image"
                                                onChange={(event) => {
                                                    setFieldValue("image", event.currentTarget.files[0]);
                                                }}
                                            />
                                        </Box>
                                        <Box sx={{ gridColumn: "span 2" }}>
                                            <InputLabel sx={{ mb: 1 }}>Party Symbol</InputLabel>
                                            <Input
                                                fullWidth
                                                type="file"
                                                name="symbol"
                                                onChange={(event) => {
                                                    setFieldValue("symbol", event.currentTarget.files[0]);
                                                }}
                                            />
                                        </Box>
                                    </Box>
                                    <Box display="flex" justifyContent="end" mt="20px">
                                        <Button type="submit" disabled={loading} color="secondary" variant="contained">
                                            {loading ? <div className="spinner"></div> : 'Create Candidate'}
                                        </Button>
                                    </Box>
                                </form>
                            )}
                        </Formik>
                    </Box>

                </main>
            </div>
        </ThemeProvider>
    </ColorModeContext.Provider>

    )
};
/*
    
*/
const phoneRegExp =
    /^((\+[1-9]{1,4}[ -]?)|(\([0-9]{2,3}\)[ -]?)|([0-9]{2,4})[ -]?)*?[0-9]{3,4}[ -]?[0-9]{3,4}$/;

const checkoutSchema = yup.object().shape({
    fullName: yup.string().required("required"),
    age: yup.string().required("required"),
    party: yup.string().required("required"),
    bio: yup.string().required("required"),
});
const initialValues = {
    fullName: "",
    age: "",
    party: "",
    bio: "",
    image: null,
    symbol: null,
};

export default AddCandidate;