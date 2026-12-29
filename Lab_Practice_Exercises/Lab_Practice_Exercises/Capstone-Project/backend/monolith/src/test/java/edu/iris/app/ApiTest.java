package edu.iris.app;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = "demo.seed=false")
@AutoConfigureMockMvc
class ApiTest {

  @Autowired
  MockMvc api;

  @Autowired
  com.fasterxml.jackson.databind.ObjectMapper json;

  String login(String role) throws Exception {
    var result = api
      .perform(
        post("/auth/login")
          .contentType("application/json")
          .content(
            json.writeValueAsString(
              java.util.Map.of("username", role, "password", "Iris@123")
            )
          )
      )
      .andExpect(status().isOk())
      .andReturn();
    return (
      "Bearer " +
      json
        .readTree(result.getResponse().getContentAsString())
        .get("token")
        .asText()
    );
  }

  @Test
  void workflow() throws Exception {
    String token = login("admin");
    String body = """
    {"studentName":"Asha","email":"a@example.org","marks":89,"department":"Design","address":{"city":"Pune"},"courses":[{"name":"Art"}]}
    """;
    api.perform(get("/students")).andExpect(status().isUnauthorized());
    api
      .perform(
        post("/students")
          .header("Authorization", login("student"))
          .contentType("application/json")
          .content(body)
      )
      .andExpect(status().isForbidden());
    api
      .perform(
        post("/students")
          .header("Authorization", token)
          .contentType("application/json")
          .content(body.replace("89", "101"))
      )
      .andExpect(status().isBadRequest());
    var result = api
      .perform(
        post("/students")
          .header("Authorization", token)
          .contentType("application/json")
          .content(body)
      )
      .andExpect(status().isCreated())
      .andReturn();
    String url =
      "/students/" +
      json
        .readTree(result.getResponse().getContentAsString())
        .get("studentId")
        .asText();
    api
      .perform(
        post("/students")
          .header("Authorization", token)
          .contentType("application/json")
          .content(body)
      )
      .andExpect(status().isConflict());
    api
      .perform(get(url).header("Authorization", token))
      .andExpect(jsonPath("$.address.city").value("Pune"));
    api
      .perform(
        put(url)
          .header("Authorization", token)
          .contentType("application/json")
          .content(body.replace("89", "90"))
      )
      .andExpect(jsonPath("$.marks").value(90));
    api
      .perform(
        get("/students/search?min=89&sort=marks,desc").header(
          "Authorization",
          token
        )
      )
      .andExpect(jsonPath("$.totalElements").value(1));
    api
      .perform(delete(url).header("Authorization", token))
      .andExpect(status().isNoContent());
    api
      .perform(get(url).header("Authorization", token))
      .andExpect(status().isNotFound());
  }
}
