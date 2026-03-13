package gba.leave.common.utilities;

import com.google.gson.Gson;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;


public class AppUtils {

    public static final Gson GSON = new Gson();

    public static final String DATABASE_GENERIC_ERROR = "Ne pare rau, a intervenit e eroare la nivelul bazei de date. Daca persista, contactati echipa de suport.";
    public static final String LOGGER_ERROR = "error";
    public static final String LOGGER_WARNING = "warning";
    private static final Logger LOGGER = LoggerFactory.getLogger(AppUtils.class);


}
